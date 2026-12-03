import { prisma } from "@/lib/db/prisma";
import DashboardHomeClient from "@/components/dashboard/DashboardHomeClient";
import { requireSession, getEffectiveBranchId } from "@/lib/auth/session";

export const revalidate = 0;

export default async function DashboardHomePage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const session = await requireSession("VIEW_DASHBOARD");
  const { branchId } = await searchParams;
  const scopedBranchId = getEffectiveBranchId(session, branchId);
  const branchFilter = scopedBranchId ? { branchId: scopedBranchId } : {};

  // Fetch KPI data
  const totalRooms = await prisma.room.count({ where: { isActive: true, ...branchFilter } });
  const cleanAvailableRooms = await prisma.room.count({
    where: { isActive: true, status: "CLEAN", ...branchFilter },
  });

  const pendingRequests = await prisma.bookingRequest.count({
    where: { status: "PENDING", ...branchFilter },
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const todaysCheckIns = await prisma.booking.count({
    where: {
      checkInDate: { gte: today, lt: tomorrow },
      bookingStatus: { in: ["CONFIRMED", "CHECKED_IN"] },
      ...branchFilter,
    },
  });

  const todaysCheckOuts = await prisma.booking.count({
    where: {
      checkOutDate: { gte: today, lt: tomorrow },
      bookingStatus: { in: ["CHECKED_IN", "CHECKED_OUT"] },
      ...branchFilter,
    },
  });

  const currentOccupied = await prisma.booking.count({
    where: {
      bookingStatus: "CHECKED_IN",
      ...branchFilter,
    },
  });

  const occupancyRate = totalRooms > 0 ? Math.round((currentOccupied / totalRooms) * 100) : 0;

  // Calculate Revenue
  const totalPayments = await prisma.payment.aggregate({
    _sum: { amount: true },
    where: {
      status: "SUCCESSFUL",
      booking: branchFilter,
    },
  });
  const totalRevenue = totalPayments._sum.amount || 0;

  // Fetch recent activity audit logs (omit passwordHash)
  const activityLogs = await prisma.auditLog.findMany({
    where: scopedBranchId ? { staff: { branchId: scopedBranchId } } : {},
    take: 6,
    orderBy: { createdAt: "desc" },
    include: { staff: { select: { id: true, name: true, role: true } } },
  });

  // Fetch upcoming check-ins
  const upcomingBookings = await prisma.booking.findMany({
    where: {
      bookingStatus: { in: ["CONFIRMED", "CHECKED_IN"] },
      ...branchFilter,
    },
    include: { guest: true, room: true, branch: true },
    orderBy: { checkInDate: "asc" },
    take: 5,
  });

  return (
    <DashboardHomeClient
      kpis={{
        todaysCheckIns,
        todaysCheckOuts,
        pendingRequests,
        occupancyRate,
        totalRevenue,
        cleanAvailableRooms,
        totalRooms,
      }}
      activityLogs={activityLogs}
      upcomingBookings={upcomingBookings}
    />
  );
}
