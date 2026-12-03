import { prisma } from "@/lib/db/prisma";
import RoomCalendarClient from "@/components/dashboard/RoomCalendarClient";
import { requireSession, getEffectiveBranchId } from "@/lib/auth/session";

export const revalidate = 0;

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const session = await requireSession("VIEW_CALENDAR");
  const { branchId } = await searchParams;
  const scopedBranchId = getEffectiveBranchId(session, branchId);
  const branchFilter = scopedBranchId ? { branchId: scopedBranchId } : {};

  const rooms = await prisma.room.findMany({
    where: { isActive: true, ...branchFilter },
    include: { branch: true },
    orderBy: { roomNumber: "asc" },
  });

  const bookings = await prisma.booking.findMany({
    where: {
      bookingStatus: { in: ["CONFIRMED", "CHECKED_IN"] },
      room: branchFilter,
    },
    include: { guest: true, room: true },
  });

  return <RoomCalendarClient rooms={rooms} bookings={bookings} />;
}
