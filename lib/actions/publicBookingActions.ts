"use server";

import { prisma } from "@/lib/db/prisma";
import { calculateDynamicRate } from "@/lib/actions/pricingActions";
import type { RoomType } from "@/lib/types";

export interface BranchCategoryRate {
  roomType: RoomType;
  basePrice: number;
  maxCapacity: number;
  roomCount: number;
}

export async function getBranchCategoryRates(branchId: string): Promise<BranchCategoryRate[]> {
  if (!branchId) return [];
  const rooms = await prisma.room.findMany({
    where: { branchId, isActive: true },
    orderBy: { basePrice: "asc" },
  });

  const grouped = new Map<RoomType, BranchCategoryRate>();
  for (const room of rooms) {
    const type = room.type as RoomType;
    const existing = grouped.get(type);
    if (!existing) {
      grouped.set(type, {
        roomType: type,
        basePrice: room.basePrice,
        maxCapacity: room.capacity,
        roomCount: 1,
      });
    } else {
      existing.basePrice = Math.min(existing.basePrice, room.basePrice);
      existing.maxCapacity = Math.max(existing.maxCapacity, room.capacity);
      existing.roomCount += 1;
    }
  }

  return Array.from(grouped.values());
}

export async function getBookingQuote(params: {
  branchId: string;
  roomType: RoomType;
  checkInDate: string;
  checkOutDate: string;
}) {
  try {
    const checkIn = new Date(params.checkInDate);
    const checkOut = new Date(params.checkOutDate);
    if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime()) || checkOut <= checkIn) {
      return { success: false, error: "Check-out date must be after check-in date" };
    }

    const matchingRooms = await prisma.room.findMany({
      where: {
        branchId: params.branchId,
        type: params.roomType,
        isActive: true,
      },
      orderBy: { basePrice: "asc" },
    });

    if (matchingRooms.length === 0) {
      return {
        success: false,
        error: "No active rooms of this category at the selected branch",
      };
    }

    const basePrice = matchingRooms[0].basePrice;
    const maxCapacity = Math.max(...matchingRooms.map((r) => r.capacity));
    const nights = Math.max(
      1,
      Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 3600 * 24))
    );

    const totalAmount = await calculateDynamicRate({
      basePrice,
      branchId: params.branchId,
      roomType: params.roomType,
      checkInDate: checkIn,
      checkOutDate: checkOut,
    });

    return {
      success: true,
      basePrice,
      nights,
      totalAmount,
      maxCapacity,
    };
  } catch (error) {
    console.error("Error computing booking quote:", error);
    return { success: false, error: "Could not calculate stay quote" };
  }
}

export async function lookupBookingStatus(params: { reference: string; email: string }) {
  try {
    const ref = params.reference.trim().toUpperCase();
    const email = params.email.trim().toLowerCase();

    if (!ref || !email) {
      return { success: false, error: "Please enter both your reference number and email address." };
    }

    // 1. Check BookingRequest by requestNumber
    const request = await prisma.bookingRequest.findUnique({
      where: { requestNumber: ref },
      include: { guest: true },
    });

    if (request && request.guest.email.toLowerCase() === email) {
      return {
        success: true,
        redirectUrl: `/booking/status/${request.id}`,
      };
    }

    // 2. Check confirmed Booking by bookingNumber
    const booking = await prisma.booking.findUnique({
      where: { bookingNumber: ref },
      include: { guest: true, branch: true, room: true },
    });

    if (booking && booking.guest.email.toLowerCase() === email) {
      if (booking.bookingRequestId) {
        return {
          success: true,
          redirectUrl: `/booking/status/${booking.bookingRequestId}`,
        };
      }
      return {
        success: true,
        bookingSummary: {
          bookingNumber: booking.bookingNumber,
          bookingStatus: booking.bookingStatus,
          paymentStatus: booking.paymentStatus,
          branchName: booking.branch.name,
          roomName: `${booking.room.name} (#${booking.room.roomNumber})`,
          checkInDate: booking.checkInDate.toISOString(),
          checkOutDate: booking.checkOutDate.toISOString(),
          totalAmount: booking.totalAmount,
          guestName: booking.guest.fullName,
        },
      };
    }

    return {
      success: false,
      error: "No matching reservation found for that reference number and email address.",
    };
  } catch (error) {
    console.error("Booking lookup error:", error);
    return { success: false, error: "Failed to look up reservation. Please try again." };
  }
}
