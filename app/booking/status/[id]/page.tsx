import { prisma } from "@/lib/db/prisma";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import BookingStatusClient from "@/components/booking/BookingStatusClient";
import { notFound } from "next/navigation";

export const revalidate = 0;

export default async function BookingStatusPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ pay_ref?: string; simulate_pay?: string }> }) {
  const { id } = await params;
  const { pay_ref, simulate_pay } = await searchParams;

  const request = await prisma.bookingRequest.findUnique({
    where: { id },
    include: {
      guest: true,
      branch: true,
      booking: {
        include: { room: true, payments: true }
      }
    },
  });

  if (!request) {
    notFound();
  }

  const assignedRoom = request.requestedRoomId
    ? await prisma.room.findUnique({ where: { id: request.requestedRoomId } })
    : null;

  const branches = await prisma.branch.findMany();

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#24332F]">
      <Header branches={branches} />
      <div className="pt-28 pb-16">
        <BookingStatusClient
          request={request}
          assignedRoom={assignedRoom}
          initialPayRef={pay_ref}
          autoSimulate={simulate_pay === "true"}
        />
      </div>
      <Footer branches={branches} />
    </div>
  );
}
