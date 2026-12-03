"use server";

import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";
import { requireActionSession, assertBranchAccess } from "@/lib/auth/session";

export async function runNightAuditClosing(data: {
  branchId: string;
  auditDate: string;
  notes?: string;
  staffId?: string;
}) {
  try {
    const session = await requireActionSession("MANAGE_BOOKINGS");
    assertBranchAccess(session, data.branchId);

    const auditDay = new Date(data.auditDate);
    if (Number.isNaN(auditDay.getTime())) {
      return { success: false, error: "Invalid audit date" };
    }

    const startOfDay = new Date(auditDay);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(auditDay);
    endOfDay.setHours(23, 59, 59, 999);

    // Prevent duplicate night audit for the same branch and calendar date
    const existingAudit = await prisma.nightAudit.findFirst({
      where: {
        branchId: data.branchId,
        auditDate: { gte: startOfDay, lte: endOfDay },
      },
    });

    if (existingAudit) {
      return {
        success: false,
        error: `A Night Audit closing has already been recorded for this branch on ${data.auditDate}.`,
      };
    }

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
    let otherTotal = 0;

    payments.forEach((p: { method: string; amount: number }) => {
      if (p.method === "CASH") cashTotal += p.amount;
      else if (p.method === "MOBILE_MONEY") momoTotal += p.amount;
      else if (p.method === "CARD") cardTotal += p.amount;
      else if (p.method === "PAYSTACK") paystackTotal += p.amount;
      else otherTotal += p.amount;
    });

    const totalRevenue = cashTotal + momoTotal + cardTotal + paystackTotal + otherTotal;

    const totalRooms = await prisma.room.count({
      where: { branchId: data.branchId, isActive: true },
    });

    // Count rooms occupied on the specific auditDate (not just live CHECKED_IN)
    const occupiedRooms = await prisma.booking.count({
      where: {
        branchId: data.branchId,
        bookingStatus: { in: ["CONFIRMED", "CHECKED_IN", "CHECKED_OUT"] },
        checkInDate: { lte: endOfDay },
        checkOutDate: { gt: startOfDay },
      },
    });

    const audit = await prisma.$transaction(async (tx) => {
      const created = await tx.nightAudit.create({
        data: {
          branchId: data.branchId,
          auditDate: startOfDay,
          totalRevenue,
          cashTotal,
          momoTotal,
          cardTotal,
          paystackTotal,
          occupiedRooms,
          totalRooms,
          auditedByStaffId: session.id,
          notes: data.notes?.trim() || `Night Audit closed by ${session.name} for ${data.auditDate}`,
        },
      });

      await tx.auditLog.create({
        data: {
          staffId: session.id,
          action: "RUN_NIGHT_AUDIT",
          entity: "NightAudit",
          entityId: created.id,
          newValue: `Closed Night Audit (${data.auditDate} — Total Rev: GHS ${totalRevenue.toFixed(2)})`,
        },
      });

      return created;
    });

    revalidatePath("/dashboard/night-audit");
    revalidatePath("/dashboard/reports");
    return { success: true, audit };
  } catch (error) {
    console.error("Error running night audit:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to execute night audit closing",
    };
  }
}
