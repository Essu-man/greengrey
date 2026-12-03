import { prisma } from "@/lib/db/prisma";
import BookingsClient from "@/components/dashboard/BookingsClient";
import { requireSession, getEffectiveBranchId } from "@/lib/auth/session";

export const revalidate = 0;

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const session = await requireSession("MANAGE_BOOKINGS");
  const { branchId } = await searchParams;
  const scopedBranchId = getEffectiveBranchId(session, branchId);
  const branchFilter = scopedBranchId ? { branchId: scopedBranchId } : {};

  const bookings = await prisma.booking.findMany({
    where: { ...branchFilter },
    include: {
      guest: true,
      room: true,
      branch: true,
      payments: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const availableRooms = await prisma.room.findMany({
    where: { isActive: true, status: "CLEAN", ...branchFilter },
    include: { branch: true },
  });

  const branches = await prisma.branch.findMany({
    where: scopedBranchId ? { id: scopedBranchId } : {},
    select: { id: true, name: true },
  });

  return (
    <BookingsClient
      bookings={bookings}
      availableRooms={availableRooms}
      branches={branches}
      staffId={session.id}
    />
  );
}
