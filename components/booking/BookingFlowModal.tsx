"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, CheckCircle, ArrowRight, ArrowLeft, Loader2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { createBookingRequest } from "@/lib/actions/bookingActions";
import {
  getBranchCategoryRates,
  getBookingQuote,
  type BranchCategoryRate,
} from "@/lib/actions/publicBookingActions";
import { formatCurrency } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { RoomType } from "@/lib/types";

interface BranchOption {
  id: string;
  name: string;
}

interface BookingFlowModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialBranchId?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
  branches?: BranchOption[];
}

const CATEGORY_LABELS: Record<RoomType, string> = {
  STANDARD: "Standard Classic Room",
  DELUXE: "Deluxe Suite",
  EXECUTIVE: "Executive King Suite",
  SUITE: "Presidential Suite",
};

function defaultCheckIn(): string {
  return new Date().toISOString().split("T")[0];
}

function defaultCheckOut(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().split("T")[0];
}

export default function BookingFlowModal({
  isOpen,
  onClose,
  initialBranchId = "",
  initialCheckIn = "",
  initialCheckOut = "",
  initialGuests = 2,
  branches = [],
}: BookingFlowModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Stay Details
  const [branchId, setBranchId] = useState(initialBranchId || branches[0]?.id || "");
  const [roomType, setRoomType] = useState<RoomType>("DELUXE");
  const [checkInDate, setCheckInDate] = useState(initialCheckIn || defaultCheckIn());
  const [checkOutDate, setCheckOutDate] = useState(initialCheckOut || defaultCheckOut());
  const [guestsCount, setGuestsCount] = useState(initialGuests);

  // Dynamic rates & quote from server
  const [branchRates, setBranchRates] = useState<BranchCategoryRate[]>([]);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteTotal, setQuoteTotal] = useState<number | null>(null);
  const [quoteNights, setQuoteNights] = useState<number>(2);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  // Step 2: Guest Details
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Result state
  const [resultNumber, setResultNumber] = useState<string | null>(null);
  const [resultRequestId, setResultRequestId] = useState<string | null>(null);
  const [resultRoomName, setResultRoomName] = useState<string | null>(null);

  // Sync initial props whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setError(null);
      if (initialBranchId) setBranchId(initialBranchId);
      else if (!branchId && branches[0]?.id) setBranchId(branches[0].id);
      if (initialCheckIn) setCheckInDate(initialCheckIn);
      if (initialCheckOut) setCheckOutDate(initialCheckOut);
      if (initialGuests) setGuestsCount(initialGuests);
    }
  }, [isOpen, initialBranchId, initialCheckIn, initialCheckOut, initialGuests, branches]);

  // Load available categories & base prices for selected branch
  useEffect(() => {
    if (!isOpen || !branchId) return;
    let active = true;
    getBranchCategoryRates(branchId).then((rates) => {
      if (!active) return;
      setBranchRates(rates);
      if (rates.length > 0 && !rates.some((r) => r.roomType === roomType)) {
        setRoomType(rates[0].roomType);
      }
    });
    return () => {
      active = false;
    };
  }, [isOpen, branchId]);

  // Compute live server quote (includes dynamic pricing rules)
  useEffect(() => {
    if (!isOpen || !branchId || !checkInDate || !checkOutDate) return;
    let active = true;
    setQuoteLoading(true);
    setQuoteError(null);

    getBookingQuote({
      branchId,
      roomType,
      checkInDate,
      checkOutDate,
    }).then((res) => {
      if (!active) return;
      setQuoteLoading(false);
      if (res.success && typeof res.totalAmount === "number") {
        setQuoteTotal(res.totalAmount);
        setQuoteNights(res.nights || 1);
        setQuoteError(null);
      } else {
        setQuoteTotal(null);
        setQuoteError(res.error || "Unable to calculate rate for selected dates");
      }
    });

    return () => {
      active = false;
    };
  }, [isOpen, branchId, roomType, checkInDate, checkOutDate]);

  const handleNextStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!branchId) {
      setError("Please select a branch.");
      return;
    }
    if (new Date(checkOutDate) <= new Date(checkInDate)) {
      setError("Check-out date must be after check-in date.");
      return;
    }
    if (quoteError) {
      setError(quoteError);
      return;
    }
    setStep(2);
  };

  const handleNextStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError("Please complete all required guest contact fields.");
      return;
    }
    setStep(3);
  };

  const handleSubmitRequest = async () => {
    setLoading(true);
    setError(null);
    const res = await createBookingRequest({
      branchId,
      roomType,
      checkInDate,
      checkOutDate,
      guestsCount,
      fullName,
      email,
      phone,
    });
    setLoading(false);

    if (res.success && res.requestNumber) {
      setResultNumber(res.bookingNumber || res.requestNumber);
      setResultRequestId(res.requestId || null);
      setResultRoomName(res.assignedRoomName || null);
    } else {
      setError(res.error || "Failed to confirm reservation. Please review your details.");
    }
  };

  const handleResetAndClose = () => {
    setStep(1);
    setError(null);
    setResultNumber(null);
    setResultRequestId(null);
    setResultRoomName(null);
    onClose();
  };

  if (!isOpen) return null;

  const selectedBranchName = branches.find((b) => b.id === branchId)?.name || "Selected Branch";
  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleResetAndClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
      />

      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden z-10 border border-[#E2E6E2] max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="bg-[#24332F] text-white p-6 flex items-center justify-between">
          <div>
            <span className="text-xs uppercase tracking-widest text-[#B79A68] font-semibold">
              GreenGray Guest House
            </span>
            <h3 className="font-serif text-xl font-bold">
              {resultNumber ? "Reservation Confirmed!" : "Book Your Stay"}
            </h3>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        {!resultNumber && (
          <div className="bg-[#EEF1EE] px-6 py-3 flex items-center justify-between border-b border-[#E2E6E2] text-xs font-semibold text-[#52635D]">
            <span className={step === 1 ? "text-[#24332F] font-bold" : ""}>1. Stay Details</span>
            <span>→</span>
            <span className={step === 2 ? "text-[#24332F] font-bold" : ""}>2. Guest Contact</span>
            <span>→</span>
            <span className={step === 3 ? "text-[#24332F] font-bold" : ""}>3. Review &amp; Confirm</span>
          </div>
        )}

        {/* Form Body */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 font-medium">
              {error}
            </div>
          )}

          {resultNumber ? (
            /* Instant Confirmation Screen */
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#3F7D5A] mx-auto flex items-center justify-center">
                <CheckCircle className="w-10 h-10" />
              </div>
              <h4 className="font-serif text-2xl font-bold text-[#24332F]">
                Booking #{resultNumber}
              </h4>
              <p className="text-sm text-[#52635D] max-w-md mx-auto">
                Your room at <strong>{selectedBranchName}</strong> is instantly confirmed! A
                confirmation email with your booking details has been sent to{" "}
                <strong>{email}</strong>.
              </p>

              <div className="bg-[#EEF1EE] p-4 rounded-xl border border-[#E2E6E2] text-left text-xs space-y-2 text-[#24332F]">
                <div className="flex justify-between">
                  <span className="text-[#52635D]">Status:</span>
                  <span className="font-bold text-[#236940] bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200">
                    CONFIRMED
                  </span>
                </div>
                {resultRoomName && (
                  <div className="flex justify-between">
                    <span className="text-[#52635D]">Assigned Room:</span>
                    <span className="font-semibold">{resultRoomName}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#52635D]">Dates:</span>
                  <span className="font-medium">
                    {checkInDate} to {checkOutDate} ({quoteNights} {quoteNights === 1 ? "night" : "nights"})
                  </span>
                </div>
                {quoteTotal !== null && (
                  <div className="flex justify-between">
                    <span className="text-[#52635D]">Total Amount:</span>
                    <span className="font-bold text-sm">{formatCurrency(quoteTotal)}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 flex flex-col sm:flex-row gap-3">
                {resultRequestId && (
                  <Link
                    href={`/booking/status/${resultRequestId}`}
                    onClick={handleResetAndClose}
                    className="flex-1 bg-[#B79A68] hover:bg-[#a18655] text-[#1c1917] py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    View Booking &amp; Pay Online <ExternalLink className="w-4 h-4" />
                  </Link>
                )}
                <button
                  onClick={handleResetAndClose}
                  className="flex-1 bg-[#24332F] text-white py-3 rounded-xl font-bold text-sm hover:bg-[#1b2724] transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : step === 1 ? (
            /* Step 1: Stay Details */
            <form onSubmit={handleNextStep1} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#24332F] uppercase mb-1">
                  Select Branch
                </label>
                <Select value={branchId} onValueChange={setBranchId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Branch" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#24332F] uppercase mb-1">
                  Room Category
                </label>
                <Select value={roomType} onValueChange={(val) => setRoomType(val as RoomType)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Room Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {branchRates.length > 0 ? (
                      branchRates.map((item) => (
                        <SelectItem key={item.roomType} value={item.roomType}>
                          {CATEGORY_LABELS[item.roomType]} — from {formatCurrency(item.basePrice)} / night
                        </SelectItem>
                      ))
                    ) : (
                      <>
                        <SelectItem value="STANDARD">Standard Classic Room</SelectItem>
                        <SelectItem value="DELUXE">Deluxe Suite</SelectItem>
                        <SelectItem value="EXECUTIVE">Executive King Suite</SelectItem>
                        <SelectItem value="SUITE">Presidential Suite</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#24332F] uppercase mb-1">
                    Check-in Date
                  </label>
                  <input
                    type="date"
                    min={todayStr}
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    className="w-full p-3 rounded-xl border border-[#E2E6E2] bg-[#F7F7F4] text-sm text-[#24332F] font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#24332F] uppercase mb-1">
                    Check-out Date
                  </label>
                  <input
                    type="date"
                    min={checkInDate || todayStr}
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full p-3 rounded-xl border border-[#E2E6E2] bg-[#F7F7F4] text-sm text-[#24332F] font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#24332F] uppercase mb-1">
                  Number of Guests
                </label>
                <Select value={guestsCount.toString()} onValueChange={(val) => setGuestsCount(parseInt(val, 10))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Number of Guests" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 Guest</SelectItem>
                    <SelectItem value="2">2 Guests</SelectItem>
                    <SelectItem value="3">3 Guests</SelectItem>
                    <SelectItem value="4">4 Guests</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Live Quote Preview */}
              <div className="bg-[#EEF1EE] p-3.5 rounded-xl border border-[#E2E6E2] flex items-center justify-between text-xs">
                <span className="text-[#52635D] font-medium">
                  Estimated Total ({quoteNights} {quoteNights === 1 ? "night" : "nights"})
                </span>
                <span className="font-serif font-bold text-base text-[#24332F]">
                  {quoteLoading
                    ? "Calculating..."
                    : quoteTotal !== null
                      ? formatCurrency(quoteTotal)
                      : "—"}
                </span>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-[#B79A68] hover:bg-[#a18655] text-[#1c1917] py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md"
                >
                  Continue to Guest Details
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          ) : step === 2 ? (
            /* Step 2: Guest Details */
            <form onSubmit={handleNextStep2} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#24332F] uppercase mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kwesi Appiah"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#E2E6E2] bg-[#F7F7F4] text-sm text-[#24332F] font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#24332F] uppercase mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  placeholder="e.g. kwesi@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#E2E6E2] bg-[#F7F7F4] text-sm text-[#24332F] font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#24332F] uppercase mb-1">
                  Phone / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  placeholder="+233 24 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#E2E6E2] bg-[#F7F7F4] text-sm text-[#24332F] font-medium"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 bg-[#EEF1EE] text-[#24332F] py-3 rounded-xl font-semibold flex items-center justify-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#B79A68] text-[#1c1917] py-3 rounded-xl font-bold flex items-center justify-center gap-2"
                >
                  Review Booking <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          ) : (
            /* Step 3: Review & Submit */
            <div className="space-y-4">
              <div className="bg-[#EEF1EE] p-4 rounded-xl border border-[#E2E6E2] text-xs space-y-2 text-[#24332F]">
                <div className="font-bold uppercase text-[11px] text-[#52635D]">Stay Overview</div>
                <div className="flex justify-between">
                  <span>Branch:</span>
                  <span className="font-semibold">{selectedBranchName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Room Category:</span>
                  <span className="font-semibold">{CATEGORY_LABELS[roomType]}</span>
                </div>
                <div className="flex justify-between">
                  <span>Stay Duration:</span>
                  <span className="font-semibold">
                    {checkInDate} to {checkOutDate} ({quoteNights} nights)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Guests:</span>
                  <span className="font-semibold">{guestsCount} Guest(s)</span>
                </div>
                <div className="pt-2 border-t border-[#E2E6E2] flex justify-between text-sm">
                  <span className="font-bold">Estimated Total:</span>
                  <span className="font-serif font-bold text-[#24332F]">
                    {quoteTotal !== null ? formatCurrency(quoteTotal) : "Calculated on submit"}
                  </span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-[#E2E6E2] text-xs space-y-1 text-[#24332F]">
                <div className="font-bold uppercase text-[11px] text-[#52635D]">Guest Details</div>
                <div><strong>Name:</strong> {fullName}</div>
                <div><strong>Email:</strong> {email}</div>
                <div><strong>Phone:</strong> {phone}</div>
              </div>

              <p className="text-[11px] text-[#52635D] leading-tight">
                * <strong>Instant Confirmation:</strong> Your room will be reserved immediately and a confirmation email will be sent to <strong>{email}</strong>. You can pay online or settle at check-in.
              </p>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex-1 bg-[#EEF1EE] text-[#24332F] py-3 rounded-xl font-semibold flex items-center justify-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" /> Edit
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSubmitRequest}
                  className="flex-1 bg-[#24332F] hover:bg-[#1b2724] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-lg"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Reservation"}
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
