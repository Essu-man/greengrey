import { prisma } from "@/lib/db/prisma";
import GuestsClient from "@/components/dashboard/GuestsClient";
import { requireSession, getEffectiveBranchId } from "@/lib/auth/session";

export const revalidate = 0;

export default async function GuestsPage({
  searchParams,
}: {
  searchParams: Promise<{ branchId?: string }>;
}) {
  const session = await requireSession("VIEW_GUESTS");
  const { branchId } = await searchParams;
  const scopedBranchId = getEffectiveBranchId(session, branchId);

  const guests = await prisma.guest.findMany({
    where: scopedBranchId
      ? {
          OR: [
            { bookings: { some: { branchId: scopedBranchId } } },
            { bookingRequests: { some: { branchId: scopedBranchId } } },
          ],
        }
      : {},
    include: {
      bookings: {
        where: scopedBranchId ? { branchId: scopedBranchId } : {},
        include: { room: true, branch: true },
        orderBy: { checkInDate: "desc" },
      },
      payments: {
        where: scopedBranchId ? { booking: { branchId: scopedBranchId } } : {},
      },
    },
    orderBy: { fullName: "asc" },
  });

  return <GuestsClient guests={guests} />;
}
