import { prisma } from "@/lib/db/prisma";
import PaymentsClient from "@/components/dashboard/PaymentsClient";
import { requireSession, getEffectiveBranchId } from "@/lib/auth/session";

export const revalidate = 0;

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const session = await requireSession("VIEW_PAYMENTS");
  const { branchId } = await searchParams;
  const scopedBranchId = getEffectiveBranchId(session, branchId);
  const branchFilter = scopedBranchId ? { booking: { branchId: scopedBranchId } } : {};

  const payments = await prisma.payment.findMany({
    where: { ...branchFilter },
    include: {
      guest: true,
      booking: { include: { branch: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return <PaymentsClient payments={payments} />;
}
