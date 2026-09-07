import { prisma } from "@/lib/db/prisma";
import BookingsClient from "@/components/dashboard/BookingsClient";
import { cookies } from "next/headers";

export const revalidate = 0;

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const { branchId } = await searchParams;
  const branchFilter = branchId && branchId !== "ALL" ? { branchId } : {};

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("gg_session")?.value;
  const staff = sessionCookie ? JSON.parse(sessionCookie) : { id: "staff-1" };

  const bookings = await prisma.booking.findMany({
    where: { ...branchFilter },
    include: {
      guest: true,
      room: true,
      branch: true,
      payments: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const availableRooms = await prisma.room.findMany({
    where: { isActive: true, status: "CLEAN" },
    include: { branch: true },
  });

  const branches = await prisma.branch.findMany({
    select: { id: true, name: true },
  });

  return (
    <BookingsClient
      bookings={bookings}
      availableRooms={availableRooms}
      branches={branches}
      staffId={staff.id}
    />
  );
}
