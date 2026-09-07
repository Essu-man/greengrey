import { prisma } from "@/lib/db/prisma";
import PaymentsClient from "@/components/dashboard/PaymentsClient";

export const revalidate = 0;

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const { branchId } = await searchParams;
  const branchFilter = branchId && branchId !== "ALL" ? { booking: { branchId } } : {};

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
