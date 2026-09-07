"use client";

import { useState } from "react";
import { Plus, Search, Calendar, User, CheckCircle2, LogOut, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { checkInGuest, checkOutGuest, createWalkInBooking } from "@/lib/actions/bookingActions";
import { addFolioItem } from "@/lib/actions/folioActions";
import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
          <div className="w-36">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Bookings" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Bookings</SelectItem>
                <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                <SelectItem value="CHECKED_IN">Checked In</SelectItem>
                <SelectItem value="CHECKED_OUT">Checked Out</SelectItem>
              </SelectContent>
            </Select>
          </div>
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
                  <Select value={walkInBranchId} onValueChange={setWalkInBranchId}>
                    <SelectTrigger className="w-full bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs font-medium">
                      <SelectValue placeholder="Select Branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map(b => (
                        <SelectItem key={b.id} value={b.id}>
                          {b.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block font-semibold uppercase mb-1">Select Room</label>
                  <Select
                    value={walkInRoomId}
                    onValueChange={(val) => {
                      setWalkInRoomId(val);
                      const roomObj = availableRooms.find(r => r.id === val);
                      if (roomObj) setWalkInAmount(roomObj.basePrice);
                    }}
                  >
                    <SelectTrigger className="w-full bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs font-medium">
                      <SelectValue placeholder="Choose Clean Room" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableRooms
                        .filter(r => r.branchId === walkInBranchId)
                        .map(r => (
                          <SelectItem key={r.id} value={r.id}>
                            Room {r.roomNumber} — {r.name} (GHS {r.basePrice})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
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
                  <Select value={walkInPaymentMethod} onValueChange={(val: any) => setWalkInPaymentMethod(val)}>
                    <SelectTrigger className="w-full bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs font-medium">
                      <SelectValue placeholder="Select Method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CASH">Cash</SelectItem>
                      <SelectItem value="MOBILE_MONEY">Mobile Money (MoMo)</SelectItem>
                      <SelectItem value="CARD">Card Terminal (POS)</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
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
                <Select value={folioCategory} onValueChange={(val: any) => setFolioCategory(val)}>
                  <SelectTrigger className="w-full bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs font-medium">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LAUNDRY">Laundry & Dry Cleaning</SelectItem>
                    <SelectItem value="AIRPORT_SHUTTLE">Airport Shuttle</SelectItem>
                    <SelectItem value="BREAKFAST">Extra Breakfast / Dining</SelectItem>
                    <SelectItem value="MINIBAR">Mini-Bar Consumption</SelectItem>
                    <SelectItem value="OTHER">Other Service</SelectItem>
                  </SelectContent>
                </Select>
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
