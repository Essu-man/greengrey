"use server";

import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";
import { requireActionSession, assertBranchAccess } from "@/lib/auth/session";

export async function addFolioItem(data: {
  bookingId: string;
  description: string;
  category: "LAUNDRY" | "AIRPORT_SHUTTLE" | "BREAKFAST" | "MINIBAR" | "OTHER";
  amount: number;
  staffId?: string;
}) {
  try {
    const session = await requireActionSession("MANAGE_BOOKINGS");

    if (!data.description || data.description.trim().length < 2) {
      return { success: false, error: "Folio item description is required" };
    }
    if (typeof data.amount !== "number" || data.amount <= 0) {
      return { success: false, error: "Folio charge amount must be greater than 0" };
    }

    const booking = await prisma.booking.findUnique({
      where: { id: data.bookingId },
    });

    if (!booking) {
      return { success: false, error: "Booking not found" };
    }

    assertBranchAccess(session, booking.branchId);

    const [item] = await prisma.$transaction([
      prisma.folioItem.create({
        data: {
          bookingId: data.bookingId,
          description: data.description.trim(),
          category: data.category,
          amount: data.amount,
          staffId: session.id,
        },
      }),
      prisma.booking.update({
        where: { id: data.bookingId },
        data: {
          totalAmount: { increment: data.amount },
        },
      }),
      prisma.auditLog.create({
        data: {
          staffId: session.id,
          action: "ADD_FOLIO_ITEM",
          entity: "Booking",
          entityId: data.bookingId,
          newValue: `${data.description.trim()} (GHS ${data.amount.toFixed(2)})`,
        },
      }),
    ]);

    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard");
    return { success: true, item };
  } catch (error) {
    console.error("Error adding folio item:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to post folio charge",
    };
  }
}

export async function getBookingFolio(bookingId: string) {
  try {
    const session = await requireActionSession("MANAGE_BOOKINGS");

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: { branchId: true },
    });

    if (!booking) {
      return { success: false, error: "Booking not found" };
    }

    assertBranchAccess(session, booking.branchId);

    const items = await prisma.folioItem.findMany({
      where: { bookingId },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, items };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to fetch folio",
    };
  }
}
