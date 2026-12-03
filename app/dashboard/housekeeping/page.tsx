import { prisma } from "@/lib/db/prisma";
import HousekeepingClient from "@/components/dashboard/HousekeepingClient";
import { requireSession, getEffectiveBranchId } from "@/lib/auth/session";

export const revalidate = 0;

export default async function HousekeepingPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const session = await requireSession("MANAGE_HOUSEKEEPING");
  const { branchId } = await searchParams;
  const scopedBranchId = getEffectiveBranchId(session, branchId);
  const branchFilter = scopedBranchId ? { branchId: scopedBranchId } : {};

  const rooms = await prisma.room.findMany({
    where: { isActive: true, ...branchFilter },
    include: {
      branch: true,
      housekeeping: {
        take: 1,
        orderBy: { createdAt: "desc" },
        include: { staff: { select: { id: true, name: true } } },
      },
    },
    orderBy: { roomNumber: "asc" },
  });

  return <HousekeepingClient rooms={rooms} staffId={session.id} />;
}
