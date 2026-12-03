import { prisma } from "@/lib/db/prisma";
import NightAuditClient from "@/components/dashboard/NightAuditClient";
import { requireSession, getEffectiveBranchId } from "@/lib/auth/session";

export const revalidate = 0;

export default async function NightAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const session = await requireSession("MANAGE_BOOKINGS");
  const { branchId } = await searchParams;
  const scopedBranchId = getEffectiveBranchId(session, branchId);
  const branchFilter = scopedBranchId ? { branchId: scopedBranchId } : {};

  const auditHistory = await prisma.nightAudit.findMany({
    where: { ...branchFilter },
    include: {
      branch: true,
      staff: { select: { id: true, name: true, role: true } },
    },
    orderBy: { auditDate: "desc" },
  });

  const branches = await prisma.branch.findMany({
    where: scopedBranchId ? { id: scopedBranchId } : {},
    select: { id: true, name: true },
  });

  return (
    <NightAuditClient
      auditHistory={auditHistory}
      branches={branches}
      staffId={session.id}
    />
  );
}
