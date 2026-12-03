import { prisma } from "@/lib/db/prisma";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import RoomDetailClient from "@/components/public/RoomDetailClient";
import { notFound } from "next/navigation";

export const revalidate = 0;

export default async function RoomDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const room = await prisma.room.findUnique({
    where: { id },
    include: { branch: true },
  });

  if (!room) {
    notFound();
  }

  const branches = await prisma.branch.findMany({
    orderBy: { code: "asc" },
  });

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#24332F]">
      <Header branches={branches} />
      <div className="pt-28 pb-16">
        <RoomDetailClient room={room} branches={branches} />
      </div>
      <Footer branches={branches} />
    </div>
  );
}
