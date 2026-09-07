"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, User, CheckCircle, ShieldCheck, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { createBookingRequest } from "@/lib/actions/bookingActions";
import { formatCurrency } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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

  // Step 1: Stay Details
  const [branchId, setBranchId] = useState(initialBranchId || branches[0]?.id || "");
  const [roomType, setRoomType] = useState<"STANDARD" | "DELUXE" | "EXECUTIVE" | "SUITE">("DELUXE");
  const [checkInDate, setCheckInDate] = useState(initialCheckIn || new Date().toISOString().split("T")[0]);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 2);
  const [checkOutDate, setCheckOutDate] = useState(initialCheckOut || tomorrow.toISOString().split("T")[0]);
  const [guestsCount, setGuestsCount] = useState(initialGuests);

  // Step 2: Guest Details
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Result state
  const [resultNumber, setResultNumber] = useState<string | null>(null);

  const calculateTotal = () => {
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    const nights = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)));
    const rates = { STANDARD: 450, DELUXE: 650, EXECUTIVE: 850, SUITE: 1250 };
    return {
      nights,
      rate: rates[roomType],
      total: rates[roomType] * nights,
    };
  };

  const handleNextStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleNextStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phone) return;
    setStep(3);
  };

  const handleSubmitRequest = async () => {
    setLoading(true);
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
      setResultNumber(res.requestNumber);
    }
  };

  const handleResetAndClose = () => {
    setStep(1);
    setResultNumber(null);
    onClose();
  };

  if (!isOpen) return null;

  const { nights, rate, total } = calculateTotal();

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
        className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl overflow-hidden z-10 border border-[#E2E6E2]"
      >
        {/* Header */}
        <div className="bg-[#24332F] text-white p-6 flex items-center justify-between">
          <div>
            <span className="text-xs uppercase tracking-widest text-[#B79A68] font-semibold">
              Green Gray Guest House
            </span>
            <h3 className="font-serif text-xl font-bold">
              {resultNumber ? "Reservation Request Submitted" : "Book Your Stay"}
            </h3>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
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
            <span className={step === 3 ? "text-[#24332F] font-bold" : ""}>3. Review & Submit</span>
          </div>
        )}

        {/* Form Body */}
        <div className="p-6">
          {resultNumber ? (
            /* Success Request Screen */
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#3F7D5A] mx-auto flex items-center justify-center">
                <CheckCircle className="w-10 h-10" />
              </div>
              <h4 className="font-serif text-2xl font-bold text-[#24332F]">
                Request #{resultNumber}
              </h4>
              <p className="text-sm text-[#52635D] max-w-md mx-auto">
                Your reservation request has been received! Our front desk staff will review availability and send payment instructions to <strong>{email}</strong>.
              </p>

              <div className="bg-[#EEF1EE] p-4 rounded-xl border border-[#E2E6E2] text-left text-xs space-y-2 text-[#24332F]">
                <div className="flex justify-between">
                  <span className="text-[#52635D]">Status:</span>
                  <span className="font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    PENDING APPROVAL
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52635D]">Dates:</span>
                  <span className="font-medium">{checkInDate} to {checkOutDate} ({nights} nights)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52635D]">Estimated Total:</span>
                  <span className="font-bold text-sm">{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={handleResetAndClose}
                  className="w-full bg-[#24332F] text-white py-3 rounded-xl font-bold hover:bg-[#1b2724] transition-colors"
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
                <Select value={roomType} onValueChange={(val: any) => setRoomType(val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Room Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="STANDARD">Standard Classic Room — GHS 450 / night</SelectItem>
                    <SelectItem value="DELUXE">Deluxe Suite — GHS 650 / night</SelectItem>
                    <SelectItem value="EXECUTIVE">Executive King Suite — GHS 850 / night</SelectItem>
                    <SelectItem value="SUITE">Presidential Penthouse Suite — GHS 1,250 / night</SelectItem>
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
                <Select value={guestsCount.toString()} onValueChange={(val) => setGuestsCount(parseInt(val))}>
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

              <div className="pt-4">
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
                  Review Request <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          ) : (
            /* Step 3: Review & Submit */
            <div className="space-y-4">
              <div className="bg-[#EEF1EE] p-4 rounded-xl border border-[#E2E6E2] text-xs space-y-2 text-[#24332F]">
                <div className="font-bold uppercase text-[11px] text-[#52635D]">Stay Overview</div>
                <div className="flex justify-between">
                  <span>Room Type:</span>
                  <span className="font-semibold">{roomType}</span>
                </div>
                <div className="flex justify-between">
                  <span>Stay Duration:</span>
                  <span className="font-semibold">{checkInDate} to {checkOutDate} ({nights} nights)</span>
                </div>
                <div className="flex justify-between">
                  <span>Guests:</span>
                  <span className="font-semibold">{guestsCount} Guest(s)</span>
                </div>
                <div className="pt-2 border-t border-[#E2E6E2] flex justify-between text-sm">
                  <span className="font-bold">Estimated Total:</span>
                  <span className="font-serif font-bold text-[#24332F]">{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-[#E2E6E2] text-xs space-y-1 text-[#24332F]">
                <div className="font-bold uppercase text-[11px] text-[#52635D]">Guest Details</div>
                <div><strong>Name:</strong> {fullName}</div>
                <div><strong>Email:</strong> {email}</div>
                <div><strong>Phone:</strong> {phone}</div>
              </div>

              <p className="text-[11px] text-[#52635D] leading-tight">
                * Note: Submitting this form sends a <strong>Pending Request</strong> to staff. Once approved, you will receive an email link to complete Paystack payment to confirm your booking.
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
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit Request"}
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
