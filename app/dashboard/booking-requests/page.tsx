import { prisma } from "@/lib/db/prisma";
import BookingRequestsClient from "@/components/dashboard/BookingRequestsClient";
import { cookies } from "next/headers";

export const revalidate = 0;

export default async function BookingRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const { branchId } = await searchParams;
  const branchFilter = branchId && branchId !== "ALL" ? { branchId } : {};

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("gg_session")?.value;
  const staff = sessionCookie ? JSON.parse(sessionCookie) : { id: "staff-1" };

  const requests = await prisma.bookingRequest.findMany({
    where: { ...branchFilter },
    include: {
      guest: true,
      branch: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const availableRooms = await prisma.room.findMany({
    where: { isActive: true, status: "CLEAN" },
    include: { branch: true },
  });

  return <BookingRequestsClient requests={requests} availableRooms={availableRooms} staffId={staff.id} />;
}
