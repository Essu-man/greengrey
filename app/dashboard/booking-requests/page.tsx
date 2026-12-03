import { prisma } from "@/lib/db/prisma";
import BookingRequestsClient from "@/components/dashboard/BookingRequestsClient";
import { requireSession, getEffectiveBranchId } from "@/lib/auth/session";

export const revalidate = 0;

export default async function BookingRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const session = await requireSession("MANAGE_REQUESTS");
  const { branchId } = await searchParams;
  const scopedBranchId = getEffectiveBranchId(session, branchId);
  const branchFilter = scopedBranchId ? { branchId: scopedBranchId } : {};

  const requests = await prisma.bookingRequest.findMany({
    where: { ...branchFilter },
    include: {
      guest: true,
      branch: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const availableRooms = await prisma.room.findMany({
    where: { isActive: true, status: "CLEAN", ...branchFilter },
    include: { branch: true },
  });

  return (
    <BookingRequestsClient
      requests={requests}
      availableRooms={availableRooms}
      staffId={session.id}
    />
  );
}
