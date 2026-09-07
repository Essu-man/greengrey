import { prisma } from "@/lib/db/prisma";
import HousekeepingClient from "@/components/dashboard/HousekeepingClient";
import { cookies } from "next/headers";

export const revalidate = 0;

export default async function HousekeepingPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const { branchId } = await searchParams;
  const branchFilter = branchId && branchId !== "ALL" ? { branchId } : {};

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("gg_session")?.value;
  const staff = sessionCookie ? JSON.parse(sessionCookie) : { id: "staff-1" };

  const rooms = await prisma.room.findMany({
    where: { isActive: true, ...branchFilter },
    include: {
      branch: true,
      housekeeping: {
        take: 1,
        orderBy: { createdAt: "desc" },
        include: { staff: true },
      },
    },
    orderBy: { roomNumber: "asc" },
  });

  return <HousekeepingClient rooms={rooms} staffId={staff.id} />;
}
