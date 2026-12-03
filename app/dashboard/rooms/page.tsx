import { prisma } from "@/lib/db/prisma";
import RoomsManagerClient from "@/components/dashboard/RoomsManagerClient";
import { requireSession, getEffectiveBranchId } from "@/lib/auth/session";

export const revalidate = 0;

export default async function RoomsPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const session = await requireSession("MANAGE_ROOMS");
  const { branchId } = await searchParams;
  const scopedBranchId = getEffectiveBranchId(session, branchId);
  const branchFilter = scopedBranchId ? { branchId: scopedBranchId } : {};

  const rooms = await prisma.room.findMany({
    where: { ...branchFilter },
    include: { branch: true },
    orderBy: { roomNumber: "asc" },
  });

  const branches = await prisma.branch.findMany({
    where: scopedBranchId ? { id: scopedBranchId } : {},
    select: { id: true, name: true },
  });

  return <RoomsManagerClient rooms={rooms} branches={branches} />;
}
