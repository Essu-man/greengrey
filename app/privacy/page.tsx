import { prisma } from "@/lib/db/prisma";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Privacy Policy",
  description: "How GreenGray Guest House collects, uses, and protects guest reservation data.",
};

export default async function PrivacyPolicyPage() {
  const branches = await prisma.branch.findMany({ orderBy: { code: "asc" } });

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#24332F]">
      <Header branches={branches} />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
        <div className="bg-white rounded-2xl border border-[#E2E6E2] p-8 sm:p-12 shadow-sm space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#B79A68]">
              Legal &amp; Compliance
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#24332F] mt-2">
              Privacy Policy
            </h1>
            <p className="text-xs text-[#52635D] mt-2">
              Last updated: {new Date().getFullYear()} • Applies to GreenGrey Guest House — Kumasi and GreenGray — Kwabenya (Accra)
            </p>
          </div>

          <section className="space-y-2 text-sm text-[#52635D] leading-relaxed">
            <h2 className="font-serif text-lg font-bold text-[#24332F]">1. Information We Collect</h2>
            <p>
              When you submit a reservation request or check in at either our Kumasi or Kwabenya (Accra) branch, we collect your full name, email address, phone number, stay dates, guest count, and any stay preferences you share with our front desk.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[#52635D] leading-relaxed">
            <h2 className="font-serif text-lg font-bold text-[#24332F]">2. How We Use Your Information</h2>
            <p>
              We use your details solely to process room reservations, send booking confirmation and status updates via email, manage check-in/check-out and folio billing, and comply with Ghanaian hospitality and security regulations.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[#52635D] leading-relaxed">
            <h2 className="font-serif text-lg font-bold text-[#24332F]">3. Data Protection &amp; Sharing</h2>
            <p>
              We never sell your personal information. Access to guest records is restricted to authorized branch staff and management. Payment processing is handled via approved payment channels and we do not store full card numbers on our servers.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[#52635D] leading-relaxed">
            <h2 className="font-serif text-lg font-bold text-[#24332F]">4. Contact Us</h2>
            <p>
              For data access, correction, or deletion requests, please contact our front desk using the branch contact details in the footer below.
            </p>
          </section>
        </div>
      </main>
      <Footer branches={branches} />
    </div>
  );
}
