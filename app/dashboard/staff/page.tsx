import { prisma } from "@/lib/db/prisma";
import StaffClient from "@/components/dashboard/StaffClient";
import { requireSession } from "@/lib/auth/session";

export const revalidate = 0;

export default async function StaffPage() {
  await requireSession("MANAGE_STAFF");

  const staffMembers = await prisma.staff.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      branchId: true,
      isActive: true,
      createdAt: true,
      branch: { select: { id: true, name: true } },
    },
    orderBy: { name: "asc" },
  });

  const branches = await prisma.branch.findMany({
    select: { id: true, name: true },
    orderBy: { code: "asc" },
  });

  return <StaffClient staffMembers={staffMembers} branches={branches} />;
}
