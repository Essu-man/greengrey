import { prisma } from "@/lib/db/prisma";
import RoomsManagerClient from "@/components/dashboard/RoomsManagerClient";

export const revalidate = 0;

export default async function RoomsPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const { branchId } = await searchParams;
  const branchFilter = branchId && branchId !== "ALL" ? { branchId } : {};

  const rooms = await prisma.room.findMany({
    where: { ...branchFilter },
    include: { branch: true },
    orderBy: { roomNumber: "asc" },
  });

  const branches = await prisma.branch.findMany({
    select: { id: true, name: true },
  });

  return <RoomsManagerClient rooms={rooms} branches={branches} />;
}
