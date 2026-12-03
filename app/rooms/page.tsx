import { prisma } from "@/lib/db/prisma";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import RoomDirectoryClient from "@/components/public/RoomDirectoryClient";

export const revalidate = 0;

export default async function RoomsPage() {
  const branches = await prisma.branch.findMany({
    orderBy: { code: "asc" },
  });

  const rooms = await prisma.room.findMany({
    where: { isActive: true },
    include: { branch: true },
    orderBy: { basePrice: "asc" },
  });

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#24332F]">
      <Header branches={branches} />

      {/* Page Header */}
      <div className="bg-[#24332F] text-white pt-32 pb-16 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#B79A68]">
            Green Gray Guest House
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold mt-2 mb-4">
            Browse Accommodations
          </h1>
          <p className="text-sm sm:text-base text-white/80 font-light max-w-xl mx-auto">
            Choose from classic standard rooms to executive suites across GreenGrey Guest House — Kumasi and GreenGray — Kwabenya (Accra).
          </p>
        </div>
      </div>

      {/* Filterable Room Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <RoomDirectoryClient initialRooms={rooms} branches={branches} />
      </div>

      <Footer branches={branches} />
    </div>
  );
}
