import { prisma } from "@/lib/db/prisma";
import StaffClient from "@/components/dashboard/StaffClient";

export const revalidate = 0;

export default async function StaffPage() {
  const staffMembers = await prisma.staff.findMany({
    include: { branch: true },
    orderBy: { name: "asc" },
  });

  const branches = await prisma.branch.findMany({
    select: { id: true, name: true },
  });

  return <StaffClient staffMembers={staffMembers} branches={branches} />;
}
