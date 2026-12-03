import { prisma } from "@/lib/db/prisma";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import { getSystemSettings } from "@/lib/actions/settingsActions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Terms of Service",
  description: "Booking terms, check-in/check-out rules, and house policies for GreenGray Guest House.",
};

export default async function TermsPage() {
  const [branches, settings] = await Promise.all([
    prisma.branch.findMany({ orderBy: { code: "asc" } }),
    getSystemSettings(),
  ]);

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#24332F]">
      <Header branches={branches} />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
        <div className="bg-white rounded-2xl border border-[#E2E6E2] p-8 sm:p-12 shadow-sm space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#B79A68]">
              Guest House Policies
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#24332F] mt-2">
              Terms of Service
            </h1>
            <p className="text-xs text-[#52635D] mt-2">
              Applies to GreenGrey Guest House — Kumasi and GreenGray — Kwabenya (Accra)
            </p>
          </div>

          <section className="space-y-2 text-sm text-[#52635D] leading-relaxed">
            <h2 className="font-serif text-lg font-bold text-[#24332F]">1. Reservations &amp; Confirmation</h2>
            <p>
              Online submissions create a pending booking request reviewed by branch staff. A reservation is confirmed only after staff approval and payment confirmation.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[#52635D] leading-relaxed">
            <h2 className="font-serif text-lg font-bold text-[#24332F]">2. Check-in &amp; Check-out</h2>
            <p>
              Standard check-in begins at <strong>{settings.checkInTime}</strong> and check-out is at <strong>{settings.checkOutTime}</strong>. Valid government-issued photo identification is required at check-in. Early check-in or late check-out is subject to room availability.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[#52635D] leading-relaxed">
            <h2 className="font-serif text-lg font-bold text-[#24332F]">3. Cancellations &amp; Refunds</h2>
            <p>
              Free cancellation is available up to 48 hours prior to the scheduled check-in date. Late cancellations or no-shows may incur a one-night charge. Approved refunds are processed within 3 business days.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[#52635D] leading-relaxed">
            <h2 className="font-serif text-lg font-bold text-[#24332F]">4. House Conduct</h2>
            <p>
              Smoking inside guest rooms is strictly prohibited. Guests are responsible for any damage to guest house property or additional folio services (laundry, meals, shuttle, minibar) incurred during their stay.
            </p>
          </section>
        </div>
      </main>
      <Footer branches={branches} />
    </div>
  );
}
