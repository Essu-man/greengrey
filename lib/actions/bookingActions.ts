"use server";

import { prisma } from "@/lib/db/prisma";
import { generateRef } from "@/lib/utils";
import { verifyPaystackTransaction } from "@/lib/paystack";
import { sendEmail, emailTemplates } from "@/lib/email";
import { RoomStatus } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { requireActionSession, assertBranchAccess } from "@/lib/auth/session";
import { bookingRequestSchema, walkInBookingSchema } from "@/lib/validations";
import { calculateDynamicRate } from "@/lib/actions/pricingActions";
import { getSystemSettings } from "@/lib/actions/settingsActions";
import { checkRateLimit } from "@/lib/rateLimit";

async function dispatchEmailIfEnabled(params: Parameters<typeof sendEmail>[0]) {
  const settings = await getSystemSettings();
  if (!settings.autoEmail) return;
  await sendEmail(params);
}

// 1. Submit Online Booking Request (Public Guest Action)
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
    const parsed = bookingRequestSchema.safeParse({
      ...data,
      guestsCount: Number(data.guestsCount),
    });

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid booking request details",
      };
    }

    const input = parsed.data;
    const checkIn = new Date(input.checkInDate);
    const checkOut = new Date(input.checkOutDate);

    if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
      return { success: false, error: "Invalid check-in or check-out date" };
    }
    if (checkOut <= checkIn) {
      return { success: false, error: "Check-out date must be after check-in date" };
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    if (checkIn < todayStart) {
      return { success: false, error: "Check-in date cannot be in the past" };
    }

    // Find matching active rooms in the selected branch to check live availability
    const matchingRooms = await prisma.room.findMany({
      where: { branchId: input.branchId, type: input.roomType, isActive: true },
      include: {
        bookings: {
          where: {
            bookingStatus: { in: ["CONFIRMED", "CHECKED_IN"] },
            checkInDate: { lt: checkOut },
            checkOutDate: { gt: checkIn },
          },
          select: { id: true },
        },
      },
      orderBy: { basePrice: "asc" },
    });

    if (matchingRooms.length === 0) {
      return {
        success: false,
        error: "No active rooms of this category exist at the selected branch",
      };
    }

    const maxCapacity = Math.max(...matchingRooms.map((r) => r.capacity));
    if (input.guestsCount > maxCapacity) {
      return {
        success: false,
        error: `Selected room category accommodates at most ${maxCapacity} guests`,
      };
    }

    // Pick first room with zero overlapping confirmed/checked-in bookings
    const availableRoom = matchingRooms.find(
      (r) => r.bookings.length === 0 && r.capacity >= input.guestsCount
    );
    if (!availableRoom) {
      return {
        success: false,
        error:
          "All rooms in this category are already booked for those dates. Please try another category or date range.",
      };
    }

    const basePrice = availableRoom.basePrice;
    const totalAmount = await calculateDynamicRate({
      basePrice,
      branchId: input.branchId,
      roomType: input.roomType,
      checkInDate: checkIn,
      checkOutDate: checkOut,
    });

    const normalizedEmail = input.email.toLowerCase().trim();

    const rate = checkRateLimit(`booking_req:${normalizedEmail}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return {
        success: false,
        error: `Too many booking attempts from this email. Please wait ${rate.retryAfterSeconds} seconds.`,
      };
    }

    // Find or create Guest
    let guest = await prisma.guest.findUnique({
      where: { email: normalizedEmail },
    });

    if (!guest) {
      guest = await prisma.guest.create({
        data: {
          fullName: input.fullName.trim(),
          email: normalizedEmail,
          phone: input.phone.trim(),
        },
      });
    } else if (guest.fullName !== input.fullName.trim() || guest.phone !== input.phone.trim()) {
      guest = await prisma.guest.update({
        where: { id: guest.id },
        data: {
          fullName: input.fullName.trim(),
          phone: input.phone.trim(),
        },
      });
    }

    const bookingNumber = generateRef("GG");
    const requestNumber = bookingNumber;

    // Atomically create approved request record + instant CONFIRMED booking
    const { request, booking } = await prisma.$transaction(async (tx) => {
      const createdRequest = await tx.bookingRequest.create({
        data: {
          requestNumber,
          guestId: guest.id,
          branchId: input.branchId,
          roomType: input.roomType,
          requestedRoomId: availableRoom.id,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          guestsCount: input.guestsCount,
          totalAmount,
          status: "APPROVED",
        },
        include: {
          branch: true,
        },
      });

      const createdBooking = await tx.booking.create({
        data: {
          bookingNumber,
          bookingRequestId: createdRequest.id,
          guestId: guest.id,
          roomId: availableRoom.id,
          branchId: input.branchId,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          guestsCount: input.guestsCount,
          totalAmount,
          paymentStatus: "PENDING",
          bookingStatus: "CONFIRMED",
          bookingSource: "ONLINE",
        },
      });

      return { request: createdRequest, booking: createdBooking };
    });

    const formattedCheckIn = checkIn.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const formattedCheckOut = checkOut.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
    const statusUrl = `${appUrl}/booking/status/${request.id}`;
    const assignedRoomLabel = `${availableRoom.name} (#${availableRoom.roomNumber})`;

    // Send instant confirmation email to guest
    await dispatchEmailIfEnabled({
      to: normalizedEmail,
      subject: `Reservation Confirmed — Booking ${bookingNumber} | ${request.branch.name}`,
      html: emailTemplates.instantBookingConfirmed({
        guestName: input.fullName.trim(),
        bookingNumber,
        branchName: request.branch.name,
        roomName: assignedRoomLabel,
        checkIn: formattedCheckIn,
        checkOut: formattedCheckOut,
        totalAmount: `GHS ${totalAmount.toFixed(2)}`,
        statusUrl,
      }),
    });

    const staffAlertRecipient = process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || request.branch.email;
    if (staffAlertRecipient) {
      await dispatchEmailIfEnabled({
        to: staffAlertRecipient,
        subject: `New Confirmed Online Booking ${bookingNumber} — ${request.branch.name}`,
        html: emailTemplates.staffNewBookingAlert({
          requestNumber: bookingNumber,
          guestName: input.fullName.trim(),
          guestEmail: normalizedEmail,
          guestPhone: input.phone.trim(),
          branchName: request.branch.name,
          roomType: `${input.roomType} (${assignedRoomLabel})`,
          checkIn: formattedCheckIn,
          checkOut: formattedCheckOut,
          totalAmount: `GHS ${totalAmount.toFixed(2)}`,
          dashboardUrl: `${appUrl}/dashboard/bookings`,
        }),
      });
    }

    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard/calendar");
    revalidatePath("/dashboard/booking-requests");
    revalidatePath("/rooms");
    revalidatePath("/");

    return {
      success: true,
      requestId: request.id,
      bookingId: booking.id,
      requestNumber: bookingNumber,
      bookingNumber,
      assignedRoomName: assignedRoomLabel,
      confirmed: true,
    };
  } catch (error) {
    console.error("Error creating booking request:", error);
    return { success: false, error: "Failed to submit reservation request" };
  }
}

// 2. Approve Booking Request (Staff Action)
export async function approveBookingRequest(
  requestId: string,
  assignedRoomId: string,
  _staffId?: string
) {
  try {
    const session = await requireActionSession("MANAGE_REQUESTS");

    const request = await prisma.bookingRequest.findUnique({
      where: { id: requestId },
      include: { guest: true, branch: true },
    });

    if (!request) return { success: false, error: "Request not found" };
    assertBranchAccess(session, request.branchId);

    if (request.status !== "PENDING") {
      return { success: false, error: `Request is already ${request.status}` };
    }

    const room = await prisma.room.findUnique({ where: { id: assignedRoomId } });
    if (!room || !room.isActive) {
      return { success: false, error: "Assigned room not found or inactive" };
    }
    if (room.branchId !== request.branchId) {
      return { success: false, error: "Assigned room does not belong to the requested branch" };
    }
    if (room.status === "NEEDS_MAINTENANCE") {
      return { success: false, error: "Assigned room is currently under maintenance" };
    }

    // Verify room has no overlapping active bookings for the requested dates
    const overlapping = await prisma.booking.findFirst({
      where: {
        roomId: assignedRoomId,
        bookingStatus: { in: ["CONFIRMED", "CHECKED_IN"] },
        NOT: [
          { checkOutDate: { lte: request.checkInDate } },
          { checkInDate: { gte: request.checkOutDate } },
        ],
      },
    });

    if (overlapping) {
      return {
        success: false,
        error: `Room #${room.roomNumber} is already booked for those dates (${overlapping.bookingNumber}).`,
      };
    }

    await prisma.$transaction([
      prisma.bookingRequest.update({
        where: { id: requestId },
        data: {
          status: "APPROVED",
          requestedRoomId: assignedRoomId,
        },
      }),
      prisma.auditLog.create({
        data: {
          staffId: session.id,
          action: "APPROVE_REQUEST",
          entity: "BookingRequest",
          entityId: requestId,
          previousValue: "PENDING",
          newValue: `APPROVED (Room ${room.roomNumber})`,
        },
      }),
    ]);

    // Generate payment link for guest (Paystack flow left as-is)
    const payRef = generateRef("GG-PAY");
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const paymentUrl = `${appUrl}/booking/status/${request.id}?pay_ref=${payRef}`;

    const formattedCheckIn = new Date(request.checkInDate).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const formattedCheckOut = new Date(request.checkOutDate).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    await dispatchEmailIfEnabled({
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

    revalidatePath("/dashboard/booking-requests");
    return { success: true, paymentUrl };
  } catch (error) {
    console.error("Error approving request:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to approve request",
    };
  }
}

// 3. Decline Booking Request with Truly Available Alternative Suggestions (Staff Action)
export async function declineBookingRequest(
  requestId: string,
  reason: string,
  _staffId?: string
) {
  try {
    const session = await requireActionSession("MANAGE_REQUESTS");

    const request = await prisma.bookingRequest.findUnique({
      where: { id: requestId },
      include: { guest: true, branch: true },
    });

    if (!request) return { success: false, error: "Request not found" };
    assertBranchAccess(session, request.branchId);

    if (request.status !== "PENDING") {
      return { success: false, error: `Request is already ${request.status}` };
    }

    // Find rooms that actually have NO overlapping bookings for the guest's requested dates
    const availableAlternatives = await prisma.room.findMany({
      where: {
        isActive: true,
        status: { not: "NEEDS_MAINTENANCE" },
        capacity: { gte: request.guestsCount },
        bookings: {
          none: {
            bookingStatus: { in: ["CONFIRMED", "CHECKED_IN"] },
            NOT: [
              { checkOutDate: { lte: request.checkInDate } },
              { checkInDate: { gte: request.checkOutDate } },
            ],
          },
        },
      },
      include: { branch: true },
      take: 3,
    });

    const suggestions = availableAlternatives.map((r) => ({
      roomId: r.id,
      roomName: r.name,
      branchName: r.branch.name,
      price: r.basePrice,
    }));

    const cleanReason = reason.trim();

    await prisma.$transaction([
      prisma.bookingRequest.update({
        where: { id: requestId },
        data: {
          status: "DECLINED",
          declineReason: cleanReason,
          alternativeSuggestions: JSON.stringify(suggestions),
        },
      }),
      prisma.auditLog.create({
        data: {
          staffId: session.id,
          action: "DECLINE_REQUEST",
          entity: "BookingRequest",
          entityId: requestId,
          previousValue: "PENDING",
          newValue: `DECLINED (${cleanReason})`,
        },
      }),
    ]);

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const statusUrl = `${appUrl}/booking/status/${request.id}`;

    await dispatchEmailIfEnabled({
      to: request.guest.email,
      subject: `Update on your Booking Request ${request.requestNumber}`,
      html: emailTemplates.bookingDeclined({
        guestName: request.guest.fullName,
        requestNumber: request.requestNumber,
        reason: cleanReason,
        statusUrl,
      }),
    });

    revalidatePath("/dashboard/booking-requests");
    return { success: true };
  } catch (error) {
    console.error("Error declining request:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to decline request",
    };
  }
}

// 4. Confirm Payment & Complete Booking (Paystack verification left as-is; wrapped in transaction)
export async function processPaystackConfirmation(requestId: string, paystackReference: string) {
  try {
    const verifyRes = await verifyPaystackTransaction(paystackReference);

    if (!verifyRes.status || verifyRes.data?.status !== "success") {
      return { success: false, error: "Paystack payment verification failed" };
    }

    const request = await prisma.bookingRequest.findUnique({
      where: { id: requestId },
      include: { guest: true, branch: true, booking: true },
    });

    if (!request) return { success: false, error: "Request not found" };

    if (request.booking) {
      return {
        success: true,
        bookingNumber: request.booking.bookingNumber,
        bookingId: request.booking.id,
      };
    }

    if (request.status !== "APPROVED") {
      return { success: false, error: "Booking request must be approved before payment" };
    }

    const roomId = request.requestedRoomId;
    if (!roomId) return { success: false, error: "No room assigned to request" };

    const bookingNumber = generateRef("GG-BOOK");

    const booking = await prisma.$transaction(async (tx) => {
      const overlappingBooking = await tx.booking.findFirst({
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
        throw new Error("This room is no longer available for the selected dates.");
      }

      const createdBooking = await tx.booking.create({
        data: {
          bookingNumber,
          bookingRequestId: request.id,
          guestId: request.guestId,
          roomId,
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

      await tx.payment.create({
        data: {
          bookingId: createdBooking.id,
          guestId: request.guestId,
          amount: request.totalAmount,
          currency: "GHS",
          method: "PAYSTACK",
          status: "SUCCESSFUL",
          reference: paystackReference,
          metadata: JSON.stringify({ verifiedAt: new Date().toISOString() }),
        },
      });

      return createdBooking;
    });

    const formattedCheckIn = new Date(booking.checkInDate).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const formattedCheckOut = new Date(booking.checkOutDate).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    await dispatchEmailIfEnabled({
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
    return {
      success: false,
      error: error instanceof Error ? error.message : "Error processing payment confirmation",
    };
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
  staffId?: string;
}) {
  try {
    const session = await requireActionSession("CREATE_WALK_IN");

    const parsed = walkInBookingSchema.safeParse({
      ...data,
      guestsCount: Number(data.guestsCount),
      amount: Number(data.amount),
    });

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid walk-in booking details",
      };
    }

    const input = parsed.data;
    assertBranchAccess(session, input.branchId);

    const checkIn = new Date(input.checkInDate);
    const checkOut = new Date(input.checkOutDate);

    if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
      return { success: false, error: "Invalid check-in or check-out date" };
    }
    if (checkOut <= checkIn) {
      return { success: false, error: "Check-out date must be after check-in date" };
    }

    const room = await prisma.room.findUnique({ where: { id: input.roomId } });
    if (!room || !room.isActive) {
      return { success: false, error: "Selected room not found or inactive" };
    }
    if (room.branchId !== input.branchId) {
      return { success: false, error: "Selected room does not belong to this branch" };
    }
    if (room.status !== "CLEAN") {
      return {
        success: false,
        error: `Room #${room.roomNumber} is currently ${room.status.replace("_", " ")} and cannot be checked in.`,
      };
    }
    if (input.guestsCount > room.capacity) {
      return {
        success: false,
        error: `Room #${room.roomNumber} has a maximum capacity of ${room.capacity} guests.`,
      };
    }

    const normalizedEmail = input.email.toLowerCase().trim();
    const bookingNumber = generateRef("WALK");
    const payRef = generateRef("PMT-WALK");

    await prisma.$transaction(async (tx) => {
      const existingOverlapping = await tx.booking.findFirst({
        where: {
          roomId: input.roomId,
          bookingStatus: { in: ["CONFIRMED", "CHECKED_IN"] },
          NOT: [
            { checkOutDate: { lte: checkIn } },
            { checkInDate: { gte: checkOut } },
          ],
        },
      });

      if (existingOverlapping) {
        throw new Error("Selected room is already occupied for these dates.");
      }

      let guest = await tx.guest.findUnique({ where: { email: normalizedEmail } });
      if (!guest) {
        guest = await tx.guest.create({
          data: {
            fullName: input.fullName.trim(),
            email: normalizedEmail,
            phone: input.phone.trim(),
          },
        });
      }

      const booking = await tx.booking.create({
        data: {
          bookingNumber,
          guestId: guest.id,
          roomId: input.roomId,
          branchId: input.branchId,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          guestsCount: input.guestsCount,
          totalAmount: input.amount,
          paymentStatus: "SUCCESSFUL",
          bookingStatus: "CHECKED_IN",
          bookingSource: "WALK_IN",
          notes: input.notes?.trim(),
        },
      });

      await tx.payment.create({
        data: {
          bookingId: booking.id,
          guestId: guest.id,
          amount: input.amount,
          currency: "GHS",
          method: input.paymentMethod,
          status: "SUCCESSFUL",
          reference: payRef,
          metadata: JSON.stringify({ recordedBy: session.id }),
        },
      });

      await tx.auditLog.create({
        data: {
          staffId: session.id,
          action: "CREATE_WALK_IN",
          entity: "Booking",
          entityId: booking.id,
          newValue: `Walk-in (${input.paymentMethod} - GHS ${input.amount.toFixed(2)})`,
        },
      });
    });

    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard");
    return { success: true, bookingNumber };
  } catch (error) {
    console.error("Error creating walk-in booking:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to record walk-in booking",
    };
  }
}

// 6. Check-in Guest Action
export async function checkInGuest(bookingId: string, _staffId?: string) {
  try {
    const session = await requireActionSession("MANAGE_BOOKINGS");

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { room: true },
    });
    if (!booking) return { success: false, error: "Booking not found" };
    assertBranchAccess(session, booking.branchId);

    if (booking.bookingStatus !== "CONFIRMED") {
      return { success: false, error: `Cannot check in a ${booking.bookingStatus} booking` };
    }
    if (booking.room.status !== "CLEAN") {
      return {
        success: false,
        error: `Room #${booking.room.roomNumber} must be CLEAN before check-in (currently ${booking.room.status}).`,
      };
    }

    await prisma.$transaction([
      prisma.booking.update({
        where: { id: bookingId },
        data: { bookingStatus: "CHECKED_IN" },
      }),
      prisma.auditLog.create({
        data: {
          staffId: session.id,
          action: "CHECK_IN_GUEST",
          entity: "Booking",
          entityId: bookingId,
          previousValue: booking.bookingStatus,
          newValue: "CHECKED_IN",
        },
      }),
    ]);

    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error checking in guest:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to process guest check-in",
    };
  }
}

// 7. Check-out Guest Action (Automatically marks room DIRTY in a transaction)
export async function checkOutGuest(bookingId: string, _staffId?: string) {
  try {
    const session = await requireActionSession("MANAGE_BOOKINGS");

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { room: true },
    });
    if (!booking) return { success: false, error: "Booking not found" };
    assertBranchAccess(session, booking.branchId);

    if (booking.bookingStatus !== "CHECKED_IN") {
      return { success: false, error: `Cannot check out a ${booking.bookingStatus} booking` };
    }

    await prisma.$transaction([
      prisma.booking.update({
        where: { id: bookingId },
        data: { bookingStatus: "CHECKED_OUT" },
      }),
      prisma.room.update({
        where: { id: booking.roomId },
        data: { status: "DIRTY" },
      }),
      prisma.housekeepingLog.create({
        data: {
          roomId: booking.roomId,
          staffId: session.id,
          previousStatus: booking.room.status,
          newStatus: "DIRTY",
          notes: `Automatic status change upon guest check-out (Booking ${booking.bookingNumber})`,
        },
      }),
      prisma.auditLog.create({
        data: {
          staffId: session.id,
          action: "CHECK_OUT_GUEST",
          entity: "Booking",
          entityId: bookingId,
          previousValue: booking.bookingStatus,
          newValue: "CHECKED_OUT (Room marked DIRTY)",
        },
      }),
    ]);

    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard/housekeeping");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error checking out guest:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to process guest check-out",
    };
  }
}

// 8. Housekeeping Status Update
export async function updateRoomHousekeepingStatus(
  roomId: string,
  newStatus: RoomStatus,
  notes: string,
  _staffId?: string
) {
  try {
    const session = await requireActionSession("MANAGE_HOUSEKEEPING");

    const room = await prisma.room.findUnique({ where: { id: roomId } });
    if (!room) return { success: false, error: "Room not found" };
    assertBranchAccess(session, room.branchId);

    const previousStatus = room.status;

    await prisma.$transaction([
      prisma.room.update({
        where: { id: roomId },
        data: { status: newStatus },
      }),
      prisma.housekeepingLog.create({
        data: {
          roomId,
          staffId: session.id,
          previousStatus,
          newStatus,
          notes: notes?.trim() || `Updated to ${newStatus}`,
        },
      }),
    ]);

    revalidatePath("/dashboard/housekeeping");
    revalidatePath("/dashboard/rooms");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error updating housekeeping status:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update room housekeeping status",
    };
  }
}

// 9. Cancel Booking Action (Staff Action)
export async function cancelBooking(
  bookingId: string,
  reason?: string,
  markRefunded: boolean = false
) {
  try {
    const session = await requireActionSession("MANAGE_BOOKINGS");

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { guest: true, branch: true },
    });

    if (!booking) return { success: false, error: "Booking not found" };
    assertBranchAccess(session, booking.branchId);

    if (booking.bookingStatus === "CHECKED_OUT" || booking.bookingStatus === "CANCELLED") {
      return { success: false, error: `Cannot cancel a ${booking.bookingStatus} booking` };
    }

    const cleanReason = reason?.trim() || "Cancelled by front desk";
    const nextPaymentStatus = markRefunded ? "REFUNDED" : booking.paymentStatus;

    await prisma.$transaction([
      prisma.booking.update({
        where: { id: bookingId },
        data: {
          bookingStatus: "CANCELLED",
          paymentStatus: nextPaymentStatus,
          notes: booking.notes
            ? `${booking.notes} | Cancelled: ${cleanReason}`
            : `Cancelled: ${cleanReason}`,
        },
      }),
      ...(markRefunded
        ? [
            prisma.payment.updateMany({
              where: { bookingId, status: "SUCCESSFUL" },
              data: { status: "REFUNDED" },
            }),
          ]
        : []),
      prisma.auditLog.create({
        data: {
          staffId: session.id,
          action: "CANCEL_BOOKING",
          entity: "Booking",
          entityId: bookingId,
          previousValue: booking.bookingStatus,
          newValue: `CANCELLED${markRefunded ? " (REFUNDED)" : ""} — ${cleanReason}`,
        },
      }),
    ]);

    await dispatchEmailIfEnabled({
      to: booking.guest.email,
      subject: `Booking Cancelled — ${booking.bookingNumber}`,
      html: emailTemplates.bookingCancelled({
        guestName: booking.guest.fullName,
        bookingNumber: booking.bookingNumber,
        branchName: booking.branch.name,
        reason: cleanReason,
      }),
    });

    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard/payments");
    revalidatePath("/dashboard/calendar");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error cancelling booking:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to cancel booking",
    };
  }
}

// 10. Record Additional / Folio Balance Payment (Front Desk Action)
export async function recordBookingPayment(data: {
  bookingId: string;
  amount: number;
  method: "CASH" | "MOBILE_MONEY" | "CARD" | "OTHER";
  notes?: string;
}) {
  try {
    const session = await requireActionSession("MANAGE_BOOKINGS");

    if (!Number.isFinite(data.amount) || data.amount <= 0) {
      return { success: false, error: "Payment amount must be greater than 0" };
    }

    const booking = await prisma.booking.findUnique({
      where: { id: data.bookingId },
      include: { payments: { where: { status: "SUCCESSFUL" } } },
    });

    if (!booking) return { success: false, error: "Booking not found" };
    assertBranchAccess(session, booking.branchId);

    const previouslyPaid = booking.payments.reduce((sum, p) => sum + p.amount, 0);
    const newTotalPaid = previouslyPaid + data.amount;
    const payRef = generateRef("PMT-BAL");

    await prisma.$transaction([
      prisma.payment.create({
        data: {
          bookingId: booking.id,
          guestId: booking.guestId,
          amount: data.amount,
          currency: "GHS",
          method: data.method,
          status: "SUCCESSFUL",
          reference: payRef,
          metadata: JSON.stringify({
            recordedBy: session.id,
            notes: data.notes?.trim() || "Folio / balance settlement",
          }),
        },
      }),
      prisma.booking.update({
        where: { id: booking.id },
        data: {
          paymentStatus: newTotalPaid >= booking.totalAmount ? "SUCCESSFUL" : "PENDING",
        },
      }),
      prisma.auditLog.create({
        data: {
          staffId: session.id,
          action: "RECORD_BALANCE_PAYMENT",
          entity: "Booking",
          entityId: booking.id,
          newValue: `${data.method} GHS ${data.amount.toFixed(2)} (${payRef})`,
        },
      }),
    ]);

    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard/payments");
    revalidatePath("/dashboard/night-audit");
    revalidatePath("/dashboard");
    return { success: true, reference: payRef };
  } catch (error) {
    console.error("Error recording booking payment:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to record payment",
    };
  }
}
