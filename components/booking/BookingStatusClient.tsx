"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, Clock, XCircle, ShieldCheck, CreditCard, ArrowRight, Sparkles, Building2, Calendar } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { processPaystackConfirmation } from "@/lib/actions/bookingActions";
import { useRouter } from "next/navigation";

interface BookingStatusClientProps {
  request: {
    id: string;
    requestNumber: string;
    status: string;
    declineReason?: string | null;
    alternativeSuggestions?: string | null;
    totalAmount: number;
    checkInDate: Date | string;
    checkOutDate: Date | string;
    guestsCount: number;
    guest: { fullName: string; email: string; phone: string };
    branch: { name: string; address: string };
    booking?: {
      bookingNumber: string;
      bookingStatus: string;
      paystackRef?: string | null;
      room: { name: string; roomNumber: string };
    } | null;
  };
  assignedRoom?: { id: string; name: string; roomNumber: string; basePrice: number } | null;
  initialPayRef?: string;
  autoSimulate?: boolean;
}

export default function BookingStatusClient({
  request,
  assignedRoom,
  initialPayRef,
  autoSimulate,
}: BookingStatusClientProps) {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [paySuccess, setPaySuccess] = useState<boolean>(!!request.booking);
  const router = useRouter();

  let alternatives: Array<{ roomId: string; roomName: string; branchName: string; price: number }> = [];
  try {
    if (request.alternativeSuggestions) {
      alternatives = JSON.parse(request.alternativeSuggestions);
    }
  } catch (e) {
    alternatives = [];
  }

  // Auto handle simulation if redirected from test sandbox
  useEffect(() => {
    if (autoSimulate && request.status === "APPROVED" && !paySuccess) {
      handlePaystackPayment(initialPayRef || `GG-SIM-${Date.now()}`);
    }
  }, [autoSimulate]);

  const handlePaystackPayment = async (overrideRef?: string) => {
    setLoading(true);
    setErrorMessage(null);
    const payRef = overrideRef || initialPayRef || `GG-PAY-${Date.now()}`;

    // Call server action to verify Paystack reference and confirm booking
    const result = await processPaystackConfirmation(request.id, payRef);
    setLoading(false);

    if (result.success) {
      setPaySuccess(true);
      router.refresh();
    } else {
      setErrorMessage(result.error || "Payment verification failed");
    }
  };

  const isConfirmed = paySuccess || (request.booking && request.booking.bookingStatus === "CONFIRMED");

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="bg-white p-8 rounded-2xl border border-[#E2E6E2] shadow-sm mb-8">
        <div className="flex items-center justify-between border-b border-[#E2E6E2] pb-6 mb-6">
          <div>
            <span className="text-xs uppercase tracking-widest text-[#B79A68] font-semibold">
              Green Gray Reservation Lookup
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#24332F] mt-1">
              Request #{request.requestNumber}
            </h1>
          </div>

          <div>
            {isConfirmed ? (
              <span className="bg-[#ebf6f0] text-[#236940] border border-[#c3e8d2] px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> CONFIRMED
              </span>
            ) : request.status === "PENDING" ? (
              <span className="bg-[#fef8ec] text-[#9c6c18] border border-[#f7e4be] px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> PENDING REVIEW
              </span>
            ) : request.status === "APPROVED" ? (
              <span className="bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> APPROVED — PAY DUE
              </span>
            ) : (
              <span className="bg-[#fcf0f0] text-[#a33333] border border-[#f7c9c9] px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5">
                <XCircle className="w-4 h-4" /> DECLINED
              </span>
            )}
          </div>
        </div>

        {/* Guest & Reservation Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#F7F7F4] p-4 rounded-xl border border-[#E2E6E2]">
          <div>
            <span className="text-[#52635D] block">Guest Name:</span>
            <span className="font-bold text-[#24332F] text-sm">{request.guest.fullName}</span>
          </div>
          <div>
            <span className="text-[#52635D] block">Branch Location:</span>
            <span className="font-bold text-[#24332F] text-sm">{request.branch.name}</span>
          </div>
          <div>
            <span className="text-[#52635D] block">Stay Dates:</span>
            <span className="font-medium text-[#24332F]">
              {formatDate(request.checkInDate)} to {formatDate(request.checkOutDate)}
            </span>
          </div>
          <div>
            <span className="text-[#52635D] block">Total Amount:</span>
            <span className="font-serif font-bold text-sm text-[#24332F]">{formatCurrency(request.totalAmount)}</span>
          </div>
        </div>
      </div>

      {/* Dynamic Status Section */}
      {isConfirmed ? (
        /* CONFIRMED BOOKING STATE */
        <div className="bg-white p-8 rounded-2xl border border-emerald-200 shadow-xl text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#3F7D5A] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#24332F]">
            Your Reservation is Officially Confirmed!
          </h2>
          <p className="text-xs text-[#52635D] max-w-md mx-auto">
            Payment verified via Paystack. Your confirmation code is <strong>{request.booking?.bookingNumber || "GG-CONFIRMED"}</strong>. We have emailed your official check-in voucher to {request.guest.email}.
          </p>

          <div className="bg-[#EEF1EE] p-4 rounded-xl border border-[#E2E6E2] text-xs text-left max-w-md mx-auto space-y-2">
            <div className="flex justify-between">
              <span className="text-[#52635D]">Assigned Room:</span>
              <span className="font-bold text-[#24332F]">{request.booking?.room?.name || assignedRoom?.name} (Room #{request.booking?.room?.roomNumber || assignedRoom?.roomNumber})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52635D]">Payment Ref:</span>
              <span className="font-mono text-[#24332F]">{request.booking?.paystackRef || "Verified"}</span>
            </div>
          </div>
        </div>
      ) : request.status === "APPROVED" ? (
        /* APPROVED STATE — PAYSTACK PAYMENT CTA */
        <div className="bg-white p-8 rounded-2xl border border-blue-200 shadow-xl space-y-6">
          <div className="flex items-center gap-3 text-blue-900">
            <ShieldCheck className="w-7 h-7 text-[#B79A68]" />
            <div>
              <h2 className="font-serif text-xl font-bold">Request Approved — Complete Payment</h2>
              <p className="text-xs text-blue-700">Staff has reserved Room #{assignedRoom?.roomNumber} ({assignedRoom?.name}) for your stay.</p>
            </div>
          </div>

          <div className="bg-[#EEF1EE] p-5 rounded-xl border border-[#E2E6E2] flex items-center justify-between">
            <div>
              <span className="text-xs text-[#52635D] block">Amount Payable</span>
              <span className="font-serif text-2xl font-bold text-[#24332F]">{formatCurrency(request.totalAmount)}</span>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#B79A68]" />
              <span className="text-xs font-semibold text-[#24332F]">Paystack Encrypted</span>
            </div>
          </div>

          {errorMessage && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">
              {errorMessage}
            </div>
          )}

          <button
            onClick={() => handlePaystackPayment()}
            disabled={loading}
            className="w-full bg-[#B79A68] hover:bg-[#a18655] text-[#1c1917] py-4 rounded-xl font-bold text-base shadow-xl flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            {loading ? "Verifying Paystack..." : "Pay Now via Paystack (GHS " + request.totalAmount + ")"}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      ) : request.status === "DECLINED" ? (
        /* DECLINED STATE WITH ALTERNATIVE SUGGESTIONS */
        <div className="bg-white p-8 rounded-2xl border border-red-200 shadow-sm space-y-6">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#B95757]">Request Unavailable</h2>
            <p className="text-xs text-[#52635D] mt-1">
              Unfortunately, we cannot accommodate your stay for the exact requested room or dates.
            </p>

            {request.declineReason && (
              <div className="mt-3 p-3 bg-red-50 text-red-800 text-xs rounded-lg border border-red-200">
                <strong>Staff Note:</strong> {request.declineReason}
              </div>
            )}
          </div>

          {/* Alternative Suggestions Section */}
          <div className="pt-4 border-t border-[#E2E6E2]">
            <div className="flex items-center gap-2 text-sm font-bold text-[#24332F] mb-4">
              <Sparkles className="w-4 h-4 text-[#B79A68]" />
              Recommended Alternative Rooms & Dates
            </div>

            {alternatives.length > 0 ? (
              <div className="grid grid-cols-1 gap-3">
                {alternatives.map((alt, idx) => (
                  <div key={idx} className="bg-[#EEF1EE] p-4 rounded-xl border border-[#E2E6E2] flex items-center justify-between">
                    <div>
                      <span className="font-serif text-sm font-bold text-[#24332F] block">{alt.roomName}</span>
                      <span className="text-xs text-[#52635D]">{alt.branchName} • {formatCurrency(alt.price)} / night</span>
                    </div>
                    <a
                      href={`/rooms/${alt.roomId}`}
                      className="bg-[#24332F] text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-[#B79A68] hover:text-[#1c1917] transition-colors"
                    >
                      Select Room
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#52635D]">Please browse our general room directory to select another date range.</p>
            )}
          </div>
        </div>
      ) : (
        /* PENDING STATE */
        <div className="bg-white p-8 rounded-2xl border border-amber-200 shadow-sm text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 mx-auto flex items-center justify-center">
            <Clock className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="font-serif text-xl font-bold text-[#24332F]">
            Pending Staff Review
          </h2>
          <p className="text-xs text-[#52635D] max-w-md mx-auto leading-relaxed">
            Our front desk team in {request.branch.name} is currently reviewing your reservation request. As soon as it is approved, you will receive an email with Paystack payment instructions to lock in your room!
          </p>
        </div>
      )}
    </div>
  );
}
