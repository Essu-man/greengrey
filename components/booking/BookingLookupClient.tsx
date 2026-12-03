"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, CheckCircle2 } from "lucide-react";
import { lookupBookingStatus } from "@/lib/actions/publicBookingActions";
import { formatCurrency, formatDate } from "@/lib/utils";

interface WalkInSummary {
  bookingNumber: string;
  bookingStatus: string;
  paymentStatus: string;
  branchName: string;
  roomName: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  guestName: string;
}

export default function BookingLookupClient() {
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<WalkInSummary | null>(null);
  const router = useRouter();

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSummary(null);

    const res = await lookupBookingStatus({ reference, email });
    setLoading(false);

    if (res.success && res.redirectUrl) {
      router.push(res.redirectUrl);
    } else if (res.success && res.bookingSummary) {
      setSummary(res.bookingSummary);
    } else {
      setError(res.error || "Reservation not found.");
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6">
      <div className="bg-white rounded-2xl border border-[#E2E6E2] p-8 shadow-sm space-y-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#B79A68]">
            Guest Self-Service
          </span>
          <h1 className="font-serif text-3xl font-bold text-[#24332F] mt-1">
            Track Your Reservation
          </h1>
          <p className="text-xs text-[#52635D] mt-2 leading-relaxed">
            Enter your Request Reference (e.g. <code>REQ-...</code>) or Booking Confirmation Number (e.g. <code>GG-BOOK-...</code>) along with the email address used when booking.
          </p>
        </div>

        <form onSubmit={handleLookup} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase text-[#24332F] mb-1">
              Reference / Confirmation Number *
            </label>
            <input
              type="text"
              placeholder="e.g. REQ-2026-001 or GG-BOOK-8821"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="w-full p-3 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-sm font-mono uppercase text-[#24332F]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#24332F] mb-1">
              Guest Email Address *
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-sm text-[#24332F]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#24332F] hover:bg-[#1b2724] text-white py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-md"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            {loading ? "Searching..." : "Find My Booking"}
          </button>
        </form>

        {summary && (
          <div className="pt-4 border-t border-[#E2E6E2] space-y-3">
            <div className="flex items-center gap-2 text-[#236940] font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              Reservation Found — {summary.bookingNumber}
            </div>
            <div className="bg-[#EEF1EE] p-4 rounded-xl border border-[#E2E6E2] text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#52635D]">Guest:</span>
                <span className="font-bold">{summary.guestName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52635D]">Branch:</span>
                <span className="font-bold">{summary.branchName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52635D]">Room:</span>
                <span className="font-semibold">{summary.roomName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52635D]">Dates:</span>
                <span className="font-medium">
                  {formatDate(summary.checkInDate)} to {formatDate(summary.checkOutDate)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52635D]">Status:</span>
                <span className="font-bold">{summary.bookingStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52635D]">Total:</span>
                <span className="font-serif font-bold text-sm">{formatCurrency(summary.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
