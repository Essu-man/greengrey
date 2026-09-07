import { prisma } from "@/lib/db/prisma";
import GuestsClient from "@/components/dashboard/GuestsClient";

export const revalidate = 0;

export default async function GuestsPage() {
  const guests = await prisma.guest.findMany({
    include: {
      bookings: {
        include: { room: true, branch: true },
        orderBy: { checkInDate: "desc" },
      },
      payments: true,
    },
    orderBy: { fullName: "asc" },
  });

  return <GuestsClient guests={guests} />;
}
