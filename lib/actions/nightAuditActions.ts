"use server";

import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";

export async function runNightAuditClosing(data: {
  branchId: string;
  auditDate: string;
  notes?: string;
  staffId: string;
}) {
  try {
    const auditDay = new Date(data.auditDate);
    const startOfDay = new Date(auditDay);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(auditDay);
    endOfDay.setHours(23, 59, 59, 999);

    // Aggregate payments recorded on this audit date
    const payments = await prisma.payment.findMany({
      where: {
        createdAt: { gte: startOfDay, lte: endOfDay },
        booking: { branchId: data.branchId },
        status: "SUCCESSFUL",
      },
    });

    let cashTotal = 0;
    let momoTotal = 0;
    let cardTotal = 0;
    let paystackTotal = 0;

    payments.forEach((p: { method: string; amount: number }) => {
      if (p.method === "CASH") cashTotal += p.amount;
      else if (p.method === "MOBILE_MONEY") momoTotal += p.amount;
      else if (p.method === "CARD") cardTotal += p.amount;
      else if (p.method === "PAYSTACK") paystackTotal += p.amount;
    });

    const totalRevenue = cashTotal + momoTotal + cardTotal + paystackTotal;

    const totalRooms = await prisma.room.count({
      where: { branchId: data.branchId, isActive: true },
    });

    const occupiedRooms = await prisma.booking.count({
      where: {
        branchId: data.branchId,
        bookingStatus: "CHECKED_IN",
      },
    });

    const audit = await prisma.nightAudit.create({
      data: {
        branchId: data.branchId,
        auditDate: auditDay,
        totalRevenue,
        cashTotal,
        momoTotal,
        cardTotal,
        paystackTotal,
        occupiedRooms,
        totalRooms,
        auditedByStaffId: data.staffId,
        notes: data.notes || `Night Audit closed by staff for ${data.auditDate}`,
      },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        staffId: data.staffId,
        action: "RUN_NIGHT_AUDIT",
        entity: "NightAudit",
        entityId: audit.id,
        newValue: `Closed Night Audit (Total Rev: GHS ${totalRevenue.toFixed(2)})`,
      },
    });

    revalidatePath("/dashboard/night-audit");
    revalidatePath("/dashboard/reports");
    return { success: true, audit };
  } catch (error) {
    console.error("Error running night audit:", error);
    return { success: false, error: "Failed to execute night audit closing" };
  }
}
