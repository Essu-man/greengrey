"use server";

import { prisma } from "@/lib/db/prisma";
import { generateRef } from "@/lib/utils";
import { initializePaystackTransaction, verifyPaystackTransaction } from "@/lib/paystack";
import { sendEmail, emailTemplates } from "@/lib/email";
import { RoomStatus, BookingStatus, PaymentStatus } from "@/lib/types";
import { revalidatePath } from "next/cache";

// 1. Submit Online Booking Request (Guest)
export async function createBookingRequest(data: {
  branchId: string;
  roomType: "STANDARD" | "DELUXE" | "EXECUTIVE" | "SUITE";
  checkInDate: string;
  checkOutDate: string;
  guestsCount: number;
  fullName: string;
  email: string;
  phone: string;
}) {
  try {
    const checkIn = new Date(data.checkInDate);
    const checkOut = new Date(data.checkOutDate);
    const nights = Math.max(1, Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 3600 * 24)));

    // Calculate base rate from matching room type or default pricing
    const sampleRoom = await prisma.room.findFirst({
      where: { branchId: data.branchId, type: data.roomType, isActive: true },
    });
    const pricePerNight = sampleRoom ? sampleRoom.basePrice : 500;
    const totalAmount = pricePerNight * nights;

    // Find or create Guest
    let guest = await prisma.guest.findUnique({
      where: { email: data.email },
    });

    if (!guest) {
      guest = await prisma.guest.create({
        data: {
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
        },
      });
    }

    const requestNumber = generateRef("REQ");

    const request = await prisma.bookingRequest.create({
      data: {
        requestNumber,
        guestId: guest.id,
        branchId: data.branchId,
        roomType: data.roomType,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        guestsCount: data.guestsCount,
        totalAmount,
        status: "PENDING",
      },
      include: {
        branch: true,
      },
    });

    // Send acknowledgement email to guest
    const formattedCheckIn = checkIn.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    const formattedCheckOut = checkOut.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

    await sendEmail({
      to: data.email,
      subject: `Booking Request Received — Ref ${requestNumber}`,
      html: emailTemplates.bookingRequestReceived({
        guestName: data.fullName,
        requestNumber,
        branchName: request.branch.name,
        roomType: data.roomType,
        checkIn: formattedCheckIn,
        checkOut: formattedCheckOut,
        totalAmount: `GHS ${totalAmount.toFixed(2)}`,
      }),
    });

    revalidatePath("/dashboard/booking-requests");
    return { success: true, requestId: request.id, requestNumber };
  } catch (error) {
    console.error("Error creating booking request:", error);
    return { success: false, error: "Failed to submit reservation request" };
  }
}

// 2. Approve Booking Request (Staff Action)
export async function approveBookingRequest(requestId: string, assignedRoomId: string, staffId: string) {
  try {
    const request = await prisma.bookingRequest.findUnique({
      where: { id: requestId },
      include: { guest: true, branch: true },
    });

    if (!request) return { success: false, error: "Request not found" };

    const room = await prisma.room.findUnique({ where: { id: assignedRoomId } });
    if (!room) return { success: false, error: "Assigned room not found" };

    // Update request status to APPROVED & store assigned room
    await prisma.bookingRequest.update({
      where: { id: requestId },
      data: {
        status: "APPROVED",
        requestedRoomId: assignedRoomId,
      },
    });

    // Generate payment link for guest
    const payRef = generateRef("GG-PAY");
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const paymentUrl = `${appUrl}/booking/status/${request.id}?pay_ref=${payRef}`;

    const formattedCheckIn = new Date(request.checkInDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    const formattedCheckOut = new Date(request.checkOutDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

    // Send email to guest with payment instructions
    await sendEmail({
      to: request.guest.email,
      subject: `Booking Request Approved! Complete Payment — Ref ${request.requestNumber}`,
      html: emailTemplates.bookingApproved({
        guestName: request.guest.fullName,
        requestNumber: request.requestNumber,
        branchName: request.branch.name,
        roomName: room.name,
        checkIn: formattedCheckIn,
        checkOut: formattedCheckOut,
        totalAmount: `GHS ${request.totalAmount.toFixed(2)}`,
        paymentUrl,
      }),
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        staffId,
        action: "APPROVE_REQUEST",
        entity: "BookingRequest",
        entityId: requestId,
        previousValue: "PENDING",
        newValue: `APPROVED (Room ${room.roomNumber})`,
      },
    });

    revalidatePath("/dashboard/booking-requests");
    return { success: true, paymentUrl };
  } catch (error) {
    console.error("Error approving request:", error);
    return { success: false, error: "Failed to approve request" };
  }
}

// 3. Decline Booking Request with Alternative Suggestions (Staff Action)
export async function declineBookingRequest(requestId: string, reason: string, staffId: string) {
  try {
    const request = await prisma.bookingRequest.findUnique({
      where: { id: requestId },
      include: { guest: true, branch: true },
    });

    if (!request) return { success: false, error: "Request not found" };

    // Find alternative rooms in same branch or other branch
    const availableAlternatives = await prisma.room.findMany({
      where: {
        isActive: true,
        status: "CLEAN",
      },
      include: { branch: true },
      take: 3,
    });

    const suggestions = availableAlternatives.map((r: any) => ({
      roomId: r.id,
      roomName: r.name,
      branchName: r.branch.name,
      price: r.basePrice,
    }));

    await prisma.bookingRequest.update({
      where: { id: requestId },
      data: {
        status: "DECLINED",
        declineReason: reason,
        alternativeSuggestions: JSON.stringify(suggestions),
      },
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const statusUrl = `${appUrl}/booking/status/${request.id}`;

    // Send email with alternatives
    await sendEmail({
      to: request.guest.email,
      subject: `Update on your Booking Request ${request.requestNumber}`,
      html: emailTemplates.bookingDeclined({
        guestName: request.guest.fullName,
        requestNumber: request.requestNumber,
        reason,
        statusUrl,
      }),
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        staffId,
        action: "DECLINE_REQUEST",
        entity: "BookingRequest",
        entityId: requestId,
        previousValue: "PENDING",
        newValue: `DECLINED (${reason})`,
      },
    });

    revalidatePath("/dashboard/booking-requests");
    return { success: true };
  } catch (error) {
    console.error("Error declining request:", error);
    return { success: false, error: "Failed to decline request" };
  }
}

// 4. Confirm Payment & Complete Booking (Server-Verified Paystack Callback)
export async function processPaystackConfirmation(requestId: string, paystackReference: string) {
  try {
    // Server-side verification with Paystack
    const verifyRes = await verifyPaystackTransaction(paystackReference);

    if (!verifyRes.status || verifyRes.data?.status !== "success") {
      return { success: false, error: "Paystack payment verification failed" };
    }

    const request = await prisma.bookingRequest.findUnique({
      where: { id: requestId },
      include: { guest: true, branch: true },
    });

    if (!request) return { success: false, error: "Request not found" };

    // Prevent double booking check
    const roomId = request.requestedRoomId;
    if (!roomId) return { success: false, error: "No room assigned to request" };

    const overlappingBooking = await prisma.booking.findFirst({
      where: {
        roomId,
        bookingStatus: { in: ["CONFIRMED", "CHECKED_IN"] },
        NOT: [
          { checkOutDate: { lte: request.checkInDate } },
          { checkInDate: { gte: request.checkOutDate } },
        ],
      },
    });

    if (overlappingBooking) {
      return { success: false, error: "This room is no longer available for the selected dates." };
    }

    const bookingNumber = generateRef("GG-BOOK");

    // Create Confirmed Booking
    const booking = await prisma.booking.create({
      data: {
        bookingNumber,
        bookingRequestId: request.id,
        guestId: request.guestId,
        roomId: roomId,
        branchId: request.branchId,
        checkInDate: request.checkInDate,
        checkOutDate: request.checkOutDate,
        guestsCount: request.guestsCount,
        totalAmount: request.totalAmount,
        paymentStatus: "SUCCESSFUL",
        bookingStatus: "CONFIRMED",
        bookingSource: "ONLINE",
        paystackRef: paystackReference,
      },
      include: { room: true },
    });

    // Record Payment
    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        guestId: request.guestId,
        amount: request.totalAmount,
        currency: "GHS",
        method: "PAYSTACK",
        status: "SUCCESSFUL",
        reference: paystackReference,
        metadata: JSON.stringify({ verifiedAt: new Date().toISOString() }),
      },
    });

    const formattedCheckIn = new Date(booking.checkInDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    const formattedCheckOut = new Date(booking.checkOutDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

    // Send Email Confirmation
    await sendEmail({
      to: request.guest.email,
      subject: `Booking Confirmed! Green Gray Guest House — ${bookingNumber}`,
      html: emailTemplates.bookingConfirmed({
        guestName: request.guest.fullName,
        bookingNumber,
        branchName: request.branch.name,
        roomName: booking.room.name,
        checkIn: formattedCheckIn,
        checkOut: formattedCheckOut,
        amountPaid: `GHS ${booking.totalAmount.toFixed(2)}`,
        paymentRef: paystackReference,
      }),
    });

    revalidatePath("/dashboard/bookings");
    return { success: true, bookingNumber, bookingId: booking.id };
  } catch (error) {
    console.error("Error processing Paystack confirmation:", error);
    return { success: false, error: "Error processing payment confirmation" };
  }
}

// 5. Walk-in Booking Creation (Front Desk Direct)
export async function createWalkInBooking(data: {
  branchId: string;
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  guestsCount: number;
  fullName: string;
  email: string;
  phone: string;
  paymentMethod: "CASH" | "MOBILE_MONEY" | "CARD" | "OTHER";
  amount: number;
  notes?: string;
  staffId: string;
}) {
  try {
    const checkIn = new Date(data.checkInDate);
    const checkOut = new Date(data.checkOutDate);

    // Overlap check
    const existingOverlapping = await prisma.booking.findFirst({
      where: {
        roomId: data.roomId,
        bookingStatus: { in: ["CONFIRMED", "CHECKED_IN"] },
        NOT: [
          { checkOutDate: { lte: checkIn } },
          { checkInDate: { gte: checkOut } },
        ],
      },
    });

    if (existingOverlapping) {
      return { success: false, error: "Selected room is already occupied for these dates." };
    }

    // Guest lookup or creation
    let guest = await prisma.guest.findUnique({ where: { email: data.email } });
    if (!guest) {
      guest = await prisma.guest.create({
        data: {
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
        },
      });
    }

    const bookingNumber = generateRef("WALK");
    const payRef = generateRef("PMT-WALK");

    const booking = await prisma.booking.create({
      data: {
        bookingNumber,
        guestId: guest.id,
        roomId: data.roomId,
        branchId: data.branchId,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        guestsCount: data.guestsCount,
        totalAmount: data.amount,
        paymentStatus: "SUCCESSFUL",
        bookingStatus: "CHECKED_IN", // Walk-ins immediately checked in
        bookingSource: "WALK_IN",
        notes: data.notes,
      },
    });

    // Record payment
    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        guestId: guest.id,
        amount: data.amount,
        currency: "GHS",
        method: data.paymentMethod,
        status: "SUCCESSFUL",
        reference: payRef,
        metadata: JSON.stringify({ recordedBy: data.staffId }),
      },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        staffId: data.staffId,
        action: "CREATE_WALK_IN",
        entity: "Booking",
        entityId: booking.id,
        newValue: `Walk-in (${data.paymentMethod} - GHS ${data.amount})`,
      },
    });

    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard");
    return { success: true, bookingNumber };
  } catch (error) {
    console.error("Error creating walk-in booking:", error);
    return { success: false, error: "Failed to record walk-in booking" };
  }
}

// 6. Check-in Guest Action
export async function checkInGuest(bookingId: string, staffId: string) {
  try {
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) return { success: false, error: "Booking not found" };

    await prisma.booking.update({
      where: { id: bookingId },
      data: { bookingStatus: "CHECKED_IN" },
    });

    await prisma.auditLog.create({
      data: {
        staffId,
        action: "CHECK_IN_GUEST",
        entity: "Booking",
        entityId: bookingId,
        previousValue: booking.bookingStatus,
        newValue: "CHECKED_IN",
      },
    });

    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error checking in guest:", error);
    return { success: false, error: "Failed to process guest check-in" };
  }
}

// 7. Check-out Guest Action (IMPORTANT: Automatically marks room DIRTY!)
export async function checkOutGuest(bookingId: string, staffId: string) {
  try {
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) return { success: false, error: "Booking not found" };

    // 1. Update Booking status to CHECKED_OUT
    await prisma.booking.update({
      where: { id: bookingId },
      data: { bookingStatus: "CHECKED_OUT" },
    });

    // 2. IMPORTANT SRS REQUIREMENT: Automatically set Room status to DIRTY!
    const room = await prisma.room.findUnique({ where: { id: booking.roomId } });

    if (room) {
      const prevStatus = room.status;
      await prisma.room.update({
        where: { id: booking.roomId },
        data: { status: "DIRTY" },
      });

      // Log Housekeeping status change
      await prisma.housekeepingLog.create({
        data: {
          roomId: booking.roomId,
          staffId,
          previousStatus: prevStatus,
          newStatus: "DIRTY",
          notes: `Automatic status change upon guest check-out (Booking ${booking.bookingNumber})`,
        },
      });
    }

    // Audit log
    await prisma.auditLog.create({
      data: {
        staffId,
        action: "CHECK_OUT_GUEST",
        entity: "Booking",
        entityId: bookingId,
        previousValue: "CHECKED_IN",
        newValue: "CHECKED_OUT (Room marked DIRTY)",
      },
    });

    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard/housekeeping");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error checking out guest:", error);
    return { success: false, error: "Failed to process guest check-out" };
  }
}

// 8. Housekeeping Status Update
export async function updateRoomHousekeepingStatus(
  roomId: string,
  newStatus: RoomStatus,
  notes: string,
  staffId: string
) {
  try {
    const room = await prisma.room.findUnique({ where: { id: roomId } });
    if (!room) return { success: false, error: "Room not found" };

    const previousStatus = room.status;

    await prisma.room.update({
      where: { id: roomId },
      data: { status: newStatus },
    });

    await prisma.housekeepingLog.create({
      data: {
        roomId,
        staffId,
        previousStatus,
        newStatus,
        notes: notes || `Updated to ${newStatus}`,
      },
    });

    revalidatePath("/dashboard/housekeeping");
    revalidatePath("/dashboard/rooms");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error updating housekeeping status:", error);
    return { success: false, error: "Failed to update room housekeeping status" };
  }
}
