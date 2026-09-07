import { prisma } from "@/lib/db/prisma";
import NightAuditClient from "@/components/dashboard/NightAuditClient";
import { cookies } from "next/headers";

export const revalidate = 0;

export default async function NightAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const { branchId } = await searchParams;
  const branchFilter = branchId && branchId !== "ALL" ? { branchId } : {};

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("gg_session")?.value;
  const staff = sessionCookie ? JSON.parse(sessionCookie) : { id: "staff-1" };

  const auditHistory = await prisma.nightAudit.findMany({
    where: { ...branchFilter },
    include: {
      branch: true,
      staff: true,
    },
    orderBy: { auditDate: "desc" },
  });

  const branches = await prisma.branch.findMany({
    select: { id: true, name: true },
  });

  return <NightAuditClient auditHistory={auditHistory} branches={branches} staffId={staff.id} />;
}
