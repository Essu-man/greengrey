import { prisma } from "@/lib/db/prisma";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import BookingLookupClient from "@/components/booking/BookingLookupClient";

export const metadata = {
  title: "Track Your Booking",
  description: "Look up your GreenGray Guest House booking request or confirmed reservation status.",
};

export const revalidate = 0;

export default async function BookingLookupPage() {
  const branches = await prisma.branch.findMany({ orderBy: { code: "asc" } });

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#24332F]">
      <Header branches={branches} />
      <main className="pt-32 pb-20">
        <BookingLookupClient />
      </main>
      <Footer branches={branches} />
    </div>
  );
}
