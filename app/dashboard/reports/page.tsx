import { prisma } from "@/lib/db/prisma";
import ReportsClient from "@/components/dashboard/ReportsClient";

export const revalidate = 0;

export default async function ReportsPage() {
  const branches = await prisma.branch.findMany();

  const paymentsBranch1 = await prisma.payment.aggregate({
    _sum: { amount: true },
    where: { booking: { branch: { code: "GG-BRANCH-1" } }, status: "SUCCESSFUL" },
  });

  const paymentsBranch2 = await prisma.payment.aggregate({
    _sum: { amount: true },
    where: { booking: { branch: { code: "GG-BRANCH-2" } }, status: "SUCCESSFUL" },
  });

  return (
    <ReportsClient
      branch1Revenue={paymentsBranch1._sum.amount || 0}
      branch2Revenue={paymentsBranch2._sum.amount || 0}
      branches={branches}
    />
  );
}
