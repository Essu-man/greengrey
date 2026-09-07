"use client";

import { useState } from "react";
import { Plus, Search, Calendar, User, CheckCircle2, LogOut, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { checkInGuest, checkOutGuest, createWalkInBooking } from "@/lib/actions/bookingActions";
import { addFolioItem } from "@/lib/actions/folioActions";
import { useRouter } from "next/navigation";

interface BookingItem {
  id: string;
  bookingNumber: string;
  checkInDate: Date | string;
  checkOutDate: Date | string;
  guestsCount: number;
  totalAmount: number;
  paymentStatus: string;
  bookingStatus: string;
  bookingSource: string;
  guest: { fullName: string; email: string; phone: string };
  room: { id: string; name: string; roomNumber: string };
  branch: { name: string };
}

interface RoomItem {
  id: string;
  roomNumber: string;
  name: string;
  basePrice: number;
  branchId: string;
  branch: { name: string };
}

interface BookingsClientProps {
  bookings: BookingItem[];
  availableRooms: RoomItem[];
  branches: { id: string; name: string }[];
  staffId: string;
}

export default function BookingsClient({
  bookings = [],
  availableRooms = [],
  branches = [],
  staffId,
}: BookingsClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [walkInModalOpen, setWalkInModalOpen] = useState(false);
  const router = useRouter();

  // Walk-in Form State
  const [walkInBranchId, setWalkInBranchId] = useState(branches[0]?.id || "");
  const [walkInRoomId, setWalkInRoomId] = useState("");
  const [walkInCheckIn, setWalkInCheckIn] = useState(new Date().toISOString().split("T")[0]);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const [walkInCheckOut, setWalkInCheckOut] = useState(tomorrow.toISOString().split("T")[0]);
  const [walkInGuests, setWalkInGuests] = useState(2);
  const [walkInName, setWalkInName] = useState("");
  const [walkInEmail, setWalkInEmail] = useState("");
  const [walkInPhone, setWalkInPhone] = useState("");
  const [walkInPaymentMethod, setWalkInPaymentMethod] = useState<"CASH" | "MOBILE_MONEY" | "CARD" | "OTHER">("CASH");
  const [walkInAmount, setWalkInAmount] = useState(500);

  // Folio State
  const [selectedFolioBooking, setSelectedFolioBooking] = useState<BookingItem | null>(null);
  const [folioCategory, setFolioCategory] = useState<"LAUNDRY" | "AIRPORT_SHUTTLE" | "BREAKFAST" | "MINIBAR" | "OTHER">("LAUNDRY");
  const [folioDesc, setFolioDesc] = useState("");
  const [folioAmount, setFolioAmount] = useState(50);

  const handlePostFolio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFolioBooking || !folioDesc || folioAmount <= 0) return;
    setLoading(true);
    await addFolioItem({
      bookingId: selectedFolioBooking.id,
      description: folioDesc,
      category: folioCategory,
      amount: folioAmount,
      staffId,
    });
    setLoading(false);
    setSelectedFolioBooking(null);
    setFolioDesc("");
    router.refresh();
  };

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter !== "ALL" && b.bookingStatus !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchGuest = b.guest.fullName.toLowerCase().includes(q);
      const matchNum = b.bookingNumber.toLowerCase().includes(q);
      if (!matchGuest && !matchNum) return false;
    }
    return true;
  });

  const handleCheckIn = async (bookingId: string) => {
    setLoading(true);
    await checkInGuest(bookingId, staffId);
    setLoading(false);
    router.refresh();
  };

  const handleCheckOut = async (bookingId: string) => {
    setLoading(true);
    await checkOutGuest(bookingId, staffId);
    setLoading(false);
    router.refresh();
  };

  const handleCreateWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInRoomId || !walkInName || !walkInEmail || !walkInPhone) return;

    setLoading(true);
    const res = await createWalkInBooking({
      branchId: walkInBranchId,
      roomId: walkInRoomId,
      checkInDate: walkInCheckIn,
      checkOutDate: walkInCheckOut,
      guestsCount: walkInGuests,
      fullName: walkInName,
      email: walkInEmail,
      phone: walkInPhone,
      paymentMethod: walkInPaymentMethod,
      amount: walkInAmount,
      staffId,
    });
    setLoading(false);

    if (res.success) {
      setWalkInModalOpen(false);
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#B79A68] font-bold">
            Front Desk Operations
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#24332F]">
            Confirmed Reservations & Walk-ins
          </h1>
        </div>

        <button
          onClick={() => setWalkInModalOpen(true)}
          className="bg-[#24332F] hover:bg-[#1b2724] text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md flex items-center gap-2 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          New Walk-in Booking
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#E2E6E2] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#52635D]" />
          <input
            type="text"
            placeholder="Search guest or booking ref..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#F7F7F4] border border-[#E2E6E2] rounded-lg text-xs text-[#24332F] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="text-[#52635D]">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#F7F7F4] border border-[#E2E6E2] p-2 rounded-lg text-[#24332F]"
          >
            <option value="ALL">All Bookings</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CHECKED_IN">Checked In</option>
            <option value="CHECKED_OUT">Checked Out</option>
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-2xl border border-[#E2E6E2] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#24332F] text-white uppercase text-[10px] tracking-wider">
                <th className="p-4">Booking Ref</th>
                <th className="p-4">Guest Info</th>
                <th className="p-4">Room & Branch</th>
                <th className="p-4">Stay Dates</th>
                <th className="p-4">Total Paid</th>
                <th className="p-4">Source</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1EE]">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-[#52635D]">
                    No bookings found.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F7F7F4] transition-colors">
                    <td className="p-4 font-mono font-bold text-[#24332F]">{b.bookingNumber}</td>
                    <td className="p-4">
                      <span className="font-bold text-[#24332F] text-sm block">{b.guest.fullName}</span>
                      <span className="text-[10px] text-[#52635D]">{b.guest.email} • {b.guest.phone}</span>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-[#24332F] block">Room #{b.room.roomNumber} ({b.room.name})</span>
                      <span className="text-[10px] text-[#52635D]">{b.branch.name}</span>
                    </td>
                    <td className="p-4 text-[#52635D]">
                      {formatDate(b.checkInDate)} to {formatDate(b.checkOutDate)}
                    </td>
                    <td className="p-4 font-serif font-bold text-sm text-[#24332F]">
                      {formatCurrency(b.totalAmount)}
                    </td>
                    <td className="p-4">
                      <span className="bg-[#EEF1EE] text-[#24332F] px-2 py-0.5 rounded text-[10px] font-semibold border border-[#E2E6E2]">
                        {b.bookingSource}
                      </span>
                    </td>
                    <td className="p-4">
                      {b.bookingStatus === "CONFIRMED" ? (
                        <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded text-[10px] font-bold">
                          CONFIRMED
                        </span>
                      ) : b.bookingStatus === "CHECKED_IN" ? (
                        <span className="bg-[#ebf6f0] text-[#236940] border border-[#c3e8d2] px-2 py-0.5 rounded text-[10px] font-bold">
                          CHECKED IN
                        </span>
                      ) : (
                        <span className="bg-[#EEF1EE] text-[#52635D] border border-[#E2E6E2] px-2 py-0.5 rounded text-[10px] font-bold">
                          CHECKED OUT
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedFolioBooking(b)}
                        className="bg-[#EEF1EE] hover:bg-[#E2E6E2] text-[#24332F] px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 border border-[#E2E6E2]"
                        title="Post Folio Add-on Charge"
                      >
                        + Folio
                      </button>
                      {b.bookingStatus === "CONFIRMED" && (
                        <button
                          onClick={() => handleCheckIn(b.id)}
                          disabled={loading}
                          className="bg-[#3F7D5A] hover:bg-[#2b593f] text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                        >
                          Check In
                        </button>
                      )}
                      {b.bookingStatus === "CHECKED_IN" && (
                        <button
                          onClick={() => handleCheckOut(b.id)}
                          disabled={loading}
                          className="bg-[#B95757] hover:bg-[#8f3f3f] text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                          title="Check out guest and automatically set room status DIRTY"
                        >
                          Check Out
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* NEW WALK-IN BOOKING MODAL */}
      {walkInModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setWalkInModalOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative bg-white rounded-2xl p-6 max-w-lg w-full z-10 space-y-4 border border-[#E2E6E2] shadow-2xl">
            <h3 className="font-serif text-xl font-bold text-[#24332F]">New Walk-in Registration</h3>
            <p className="text-xs text-[#52635D]">
              Record direct walk-in guest details and payment at front desk.
            </p>

            <form onSubmit={handleCreateWalkIn} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase mb-1">Branch</label>
                  <select
                    value={walkInBranchId}
                    onChange={(e) => setWalkInBranchId(e.target.value)}
                    className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs font-medium"
                  >
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold uppercase mb-1">Select Room</label>
                  <select
                    value={walkInRoomId}
                    onChange={(e) => {
                      setWalkInRoomId(e.target.value);
                      const roomObj = availableRooms.find(r => r.id === e.target.value);
                      if (roomObj) setWalkInAmount(roomObj.basePrice);
                    }}
                    className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs font-medium"
                    required
                  >
                    <option value="">-- Choose Clean Room --</option>
                    {availableRooms
                      .filter(r => r.branchId === walkInBranchId)
                      .map(r => (
                        <option key={r.id} value={r.id}>
                          Room {r.roomNumber} — {r.name} (GHS {r.basePrice})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase mb-1">Check-in Date</label>
                  <input
                    type="date"
                    value={walkInCheckIn}
                    onChange={(e) => setWalkInCheckIn(e.target.value)}
                    className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase mb-1">Check-out Date</label>
                  <input
                    type="date"
                    value={walkInCheckOut}
                    onChange={(e) => setWalkInCheckOut(e.target.value)}
                    className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase mb-1">Guest Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Samuel Mensah"
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                  className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase mb-1">Email Address *</label>
                  <input
                    type="email"
                    placeholder="guest@example.com"
                    value={walkInEmail}
                    onChange={(e) => setWalkInEmail(e.target.value)}
                    className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    placeholder="+233 24 000 0000"
                    value={walkInPhone}
                    onChange={(e) => setWalkInPhone(e.target.value)}
                    className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs font-medium"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase mb-1">Payment Method</label>
                  <select
                    value={walkInPaymentMethod}
                    onChange={(e) => setWalkInPaymentMethod(e.target.value as any)}
                    className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs font-medium"
                  >
                    <option value="CASH">Cash</option>
                    <option value="MOBILE_MONEY">Mobile Money (MoMo)</option>
                    <option value="CARD">Card Terminal (POS)</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold uppercase mb-1">Amount Paid (GHS)</label>
                  <input
                    type="number"
                    value={walkInAmount}
                    onChange={(e) => setWalkInAmount(Number(e.target.value))}
                    className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs font-medium"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setWalkInModalOpen(false)}
                  className="flex-1 bg-[#EEF1EE] text-[#24332F] py-3 rounded-xl font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-[#24332F] text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Walk-in & Check-in"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POST FOLIO CHARGE MODAL */}
      {selectedFolioBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setSelectedFolioBooking(null)} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative bg-white rounded-2xl p-6 max-w-md w-full z-10 space-y-4 border border-[#E2E6E2] shadow-2xl">
            <h3 className="font-serif text-xl font-bold text-[#24332F]">Post Folio Add-on Charge</h3>
            <p className="text-xs text-[#52635D]">
              Post an incidental charge to booking <strong>{selectedFolioBooking.bookingNumber}</strong> ({selectedFolioBooking.guest.fullName}).
            </p>

            <form onSubmit={handlePostFolio} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold uppercase mb-1">Service Category</label>
                <select
                  value={folioCategory}
                  onChange={(e) => setFolioCategory(e.target.value as any)}
                  className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
                >
                  <option value="LAUNDRY">Laundry & Dry Cleaning</option>
                  <option value="AIRPORT_SHUTTLE">Airport Shuttle</option>
                  <option value="BREAKFAST">Extra Breakfast / Dining</option>
                  <option value="MINIBAR">Mini-Bar Consumption</option>
                  <option value="OTHER">Other Service</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold uppercase mb-1">Charge Description *</label>
                <input
                  type="text"
                  placeholder="e.g. Express Laundry 2 Suits"
                  value={folioDesc}
                  onChange={(e) => setFolioDesc(e.target.value)}
                  className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold uppercase mb-1">Amount (GHS) *</label>
                <input
                  type="number"
                  value={folioAmount}
                  onChange={(e) => setFolioAmount(Number(e.target.value))}
                  className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedFolioBooking(null)}
                  className="flex-1 bg-[#EEF1EE] text-[#24332F] py-3 rounded-xl font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-[#24332F] text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Post Folio Charge"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
