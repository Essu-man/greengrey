"use server";

import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";

export async function addFolioItem(data: {
  bookingId: string;
  description: string;
  category: "LAUNDRY" | "AIRPORT_SHUTTLE" | "BREAKFAST" | "MINIBAR" | "OTHER";
  amount: number;
  staffId: string;
}) {
  try {
    const item = await prisma.folioItem.create({
      data: {
        bookingId: data.bookingId,
        description: data.description,
        category: data.category,
        amount: data.amount,
        staffId: data.staffId,
      },
    });

    // Update total amount on booking
    const booking = await prisma.booking.findUnique({
      where: { id: data.bookingId },
      include: { folioItems: true },
    });

    if (booking) {
      const folioTotal = booking.folioItems.reduce((acc: number, f: { amount: number }) => acc + f.amount, 0);
      // Update booking notes/metadata if needed
      await prisma.auditLog.create({
        data: {
          staffId: data.staffId,
          action: "ADD_FOLIO_ITEM",
          entity: "Booking",
          entityId: data.bookingId,
          newValue: `${data.description} (GHS ${data.amount})`,
        },
      });
    }

    revalidatePath("/dashboard/bookings");
    return { success: true, item };
  } catch (error) {
    console.error("Error adding folio item:", error);
    return { success: false, error: "Failed to post folio charge" };
  }
}

export async function getBookingFolio(bookingId: string) {
  try {
    const items = await prisma.folioItem.findMany({
      where: { bookingId },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, items };
  } catch (error) {
    return { success: false, error: "Failed to fetch folio" };
  }
}
