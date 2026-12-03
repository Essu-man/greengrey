import { prisma } from "@/lib/db/prisma";
import ReportsClient from "@/components/dashboard/ReportsClient";
import { requireSession } from "@/lib/auth/session";

export const revalidate = 0;

export default async function ReportsPage() {
  await requireSession("VIEW_REPORTS");

  const branches = await prisma.branch.findMany({
    orderBy: { code: "asc" },
    select: { id: true, code: true, name: true },
  });

  // Compute live per-branch KPIs dynamically
  const branchMetrics = await Promise.all(
    branches.map(async (branch) => {
      const [revenueAgg, activeRooms, checkedInCount, totalBookings] = await Promise.all([
        prisma.payment.aggregate({
          _sum: { amount: true },
          where: { status: "SUCCESSFUL", booking: { branchId: branch.id } },
        }),
        prisma.room.count({
          where: { branchId: branch.id, isActive: true },
        }),
        prisma.booking.count({
          where: { branchId: branch.id, bookingStatus: "CHECKED_IN" },
        }),
        prisma.booking.count({
          where: { branchId: branch.id, bookingStatus: { not: "CANCELLED" } },
        }),
      ]);

      const occupancyRate =
        activeRooms > 0 ? Math.round((checkedInCount / activeRooms) * 100) : 0;

      return {
        id: branch.id,
        code: branch.code,
        name: branch.name,
        revenue: revenueAgg._sum.amount || 0,
        activeRooms,
        checkedInCount,
        occupancyRate,
        totalBookings,
      };
    })
  );

  // Build real monthly revenue series for the last 6 months
  const now = new Date();
  const months: { key: string; label: string; start: Date; end: Date }[] = [];
  for (let i = 5; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999);
    const key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}`;
    const label = start.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
    months.push({ key, label, start, end });
  }

  const sixMonthsStart = months[0].start;
  const recentPayments = await prisma.payment.findMany({
    where: {
      status: "SUCCESSFUL",
      createdAt: { gte: sixMonthsStart },
    },
    select: {
      amount: true,
      createdAt: true,
      booking: { select: { branchId: true } },
    },
  });

  const branchNameById = new Map(branches.map((b) => [b.id, b.name]));

  const monthlyData = months.map((m) => {
    const row: Record<string, string | number> = { month: m.label };
    for (const b of branches) {
      row[b.name] = 0;
    }

    for (const p of recentPayments) {
      if (p.createdAt >= m.start && p.createdAt <= m.end) {
        const bName = branchNameById.get(p.booking.branchId);
        if (bName) {
          row[bName] = Number(row[bName] || 0) + p.amount;
        }
      }
    }

    return row;
  });

  return (
    <ReportsClient
      branchMetrics={branchMetrics}
      monthlyData={monthlyData}
      branchNames={branches.map((b) => b.name)}
    />
  );
}
