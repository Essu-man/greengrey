import { prisma } from "@/lib/db/prisma";
import Header from "@/components/public/Header";
import Hero from "@/components/public/Hero";
import BranchSection from "@/components/public/BranchSection";
import RoomCard from "@/components/public/RoomCard";
import Footer from "@/components/public/Footer";
import { ShieldCheck, Wifi, Coffee, Sparkles, Clock } from "lucide-react";
import { getAllCmsContentMap } from "@/lib/actions/cmsActions";
import { getSystemSettings } from "@/lib/actions/settingsActions";

export const revalidate = 0; // Dynamic server fetching

export default async function HomePage() {
  const [branches, rooms, cms, settings] = await Promise.all([
    prisma.branch.findMany({
      orderBy: { code: "asc" },
      include: {
        rooms: {
          where: { isActive: true },
          select: { basePrice: true },
        },
      },
    }),
    prisma.room.findMany({
      where: { isActive: true },
      include: { branch: true },
      take: 6,
      orderBy: { basePrice: "desc" },
    }),
    getAllCmsContentMap(),
    getSystemSettings(),
  ]);

  const heroTitle = cms.hero_title || "Stay Comfortably. Experience GreenGray.";
  const heroSubtitle =
    cms.hero_subtitle ||
    "Discover curated tranquility, high-speed connectivity, and warm hospitality across Kumasi & Kwabenya (Accra).";
  const aboutText =
    cms.about_text ||
    "GreenGray Guest House offers serene boutique accommodation across Kumasi and Kwabenya (Accra), tailored for business travelers, families, and weekend retreats.";

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#24332F] selection:bg-[#B79A68] selection:text-white">
      {/* Header */}
      <Header branches={branches} />

      {/* Hero Section (CMS-driven) */}
      <Hero branches={branches} heroTitle={heroTitle} heroSubtitle={heroSubtitle} />

      {/* About Banner (CMS-driven) */}
      <section className="py-16 bg-white border-b border-[#E2E6E2]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#B79A68]">
            About Green Gray
          </span>
          <p className="font-serif text-xl sm:text-2xl text-[#24332F] mt-4 leading-relaxed">
            {aboutText}
          </p>
        </div>
      </section>

      {/* Branch Showcase */}
      <BranchSection branches={branches} />

      {/* Featured Rooms Section */}
      <section className="py-24 bg-white border-y border-[#E2E6E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#B79A68] bg-[#EEF1EE] px-3.5 py-1.5 rounded-full border border-[#E2E6E2]">
                Accommodations
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#24332F] mt-4">
                Bespoke Guest Rooms & Suites
              </h2>
            </div>
            <a
              href="/rooms"
              className="text-sm font-bold text-[#24332F] hover:text-[#B79A68] flex items-center gap-1.5 transition-colors"
            >
              Browse All Rooms & Availability →
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        </div>
      </section>

      {/* Signature Amenities */}
      <section id="amenities" className="py-24 bg-[#F7F7F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#B79A68] bg-[#EEF1EE] px-3.5 py-1.5 rounded-full border border-[#E2E6E2]">
            Guest Experience
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#24332F] mt-4 mb-16">
            Designed for Serenity & Convenience
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-left">
            <div className="bg-white p-8 rounded-2xl border border-[#E2E6E2] shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-[#24332F] text-[#B79A68] flex items-center justify-center mb-6">
                <Wifi className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#24332F] mb-2">High-Speed Wi-Fi</h3>
              <p className="text-xs text-[#52635D] leading-relaxed">
                Seamless gigabit optical fiber network across all rooms and outdoor garden terraces.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-[#E2E6E2] shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-[#24332F] text-[#B79A68] flex items-center justify-center mb-6">
                <Coffee className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#24332F] mb-2">Gourmet Breakfast</h3>
              <p className="text-xs text-[#52635D] leading-relaxed">
                Freshly prepared local and international breakfast options delivered directly to your suite or terrace.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-[#E2E6E2] shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-[#24332F] text-[#B79A68] flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#24332F] mb-2">24/7 Security</h3>
              <p className="text-xs text-[#52635D] leading-relaxed">
                Gated access control, CCTV monitoring, and round-the-clock trained concierge staff.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-[#E2E6E2] shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-[#24332F] text-[#B79A68] flex items-center justify-center mb-6">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#24332F] mb-2">Pristine Housekeeping</h3>
              <p className="text-xs text-[#52635D] leading-relaxed">
                Immaculate room cleaning, hypoallergenic linen changes, and luxury bath amenities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Policies Section */}
      <section id="policies" className="py-20 bg-[#24332F] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#B79A68] font-semibold">
                House Standards
              </span>
              <h2 className="font-serif text-3xl font-bold mt-2 mb-4">Guest House Policies</h2>
              <p className="text-sm text-white/70 font-light leading-relaxed">
                We enforce high standards of tranquility and comfort for every guest staying with us.
              </p>
            </div>

            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white/5 border border-white/10 p-6 rounded-xl">
                <div className="flex items-center gap-2 text-[#B79A68] font-semibold text-sm mb-2">
                  <Clock className="w-4 h-4" /> Check-in & Check-out
                </div>
                <p className="text-xs text-white/80 leading-relaxed">
                  Check-in starts at <strong>{settings.checkInTime}</strong>. Check-out is strictly until{" "}
                  <strong>{settings.checkOutTime}</strong> to allow deep cleaning for arriving guests.
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 p-6 rounded-xl">
                <div className="flex items-center gap-2 text-[#B79A68] font-semibold text-sm mb-2">
                  <ShieldCheck className="w-4 h-4" /> Cancellation & Refunds
                </div>
                <p className="text-xs text-white/80 leading-relaxed">
                  Free cancellation up to 48 hours prior to check-in. Paystack payment refunds are processed within 3 business days.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer branches={branches} />
    </div>
  );
}
