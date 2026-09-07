"use client";

import { useState } from "react";
import { Search, User, Mail, Phone, Calendar, DollarSign, X } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface GuestItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  notes?: string | null;
  createdAt: Date | string;
  bookings: Array<{
    id: string;
    bookingNumber: string;
    checkInDate: Date | string;
    checkOutDate: Date | string;
    totalAmount: number;
    bookingStatus: string;
    room: { name: string; roomNumber: string };
    branch: { name: string };
  }>;
  payments: Array<{
    amount: number;
  }>;
}

interface GuestsClientProps {
  guests: GuestItem[];
}

export default function GuestsClient({ guests = [] }: GuestsClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGuest, setSelectedGuest] = useState<GuestItem | null>(null);
  const [branchFilter, setBranchFilter] = useState("ALL");

  const allBranches = Array.from(
    new Set(guests.flatMap((g) => g.bookings.map((b) => b.branch.name)))
  );

  const filteredGuests = guests.filter((g) => {
    if (branchFilter !== "ALL") {
      const hasStayedAtBranch = g.bookings.some((b) => b.branch.name === branchFilter);
      if (!hasStayedAtBranch) return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        g.fullName.toLowerCase().includes(q) ||
        g.email.toLowerCase().includes(q) ||
        g.phone.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#B79A68] font-bold">
            Customer Relationship Management
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#24332F]">
            Guest Profiles & Directory
          </h1>
        </div>
      </div>

      {/* Search & Filter Input Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#E2E6E2] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#52635D]" />
          <input
            type="text"
            placeholder="Search by name, email, or phone number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#F7F7F4] border border-[#E2E6E2] rounded-lg text-xs text-[#24332F] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-[#52635D] font-semibold uppercase hidden sm:inline">Filter Branch:</span>
          <Select value={branchFilter} onValueChange={setBranchFilter}>
            <SelectTrigger className="w-[180px] bg-[#F7F7F4] border border-[#E2E6E2] text-xs font-semibold">
              <SelectValue placeholder="All Branches" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Branches</SelectItem>
              {allBranches.map((bName) => (
                <SelectItem key={bName} value={bName}>{bName}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Directory Table */}
      <div className="bg-white rounded-2xl border border-[#E2E6E2] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#24332F] text-white uppercase text-[10px] tracking-wider">
                <th className="p-4">Guest Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Phone Number</th>
                <th className="p-4">Total Stays</th>
                <th className="p-4">Total Lifetime Spend</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1EE]">
              {filteredGuests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-[#52635D]">
                    No guest profiles found matching your search.
                  </td>
                </tr>
              ) : (
                filteredGuests.map((g) => {
                  const totalSpend = g.payments.reduce((acc, p) => acc + p.amount, 0);
                  const lastBooking = g.bookings[0];

                  return (
                    <tr key={g.id} className="hover:bg-[#F7F7F4] transition-colors">
                      <td className="p-4 font-bold text-[#24332F] text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-[#EEF1EE] text-[#24332F] flex items-center justify-center font-bold text-xs">
                            {g.fullName.charAt(0)}
                          </div>
                          <span>{g.fullName}</span>
                        </div>
                      </td>
                      <td className="p-4 text-[#52635D]">{g.email}</td>
                      <td className="p-4 text-[#52635D] font-mono">{g.phone}</td>
                      <td className="p-4 font-bold text-[#24332F]">{g.bookings.length} Stays</td>
                      <td className="p-4 font-serif font-bold text-sm text-[#24332F]">
                        {formatCurrency(totalSpend)}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setSelectedGuest(g)}
                          className="bg-[#24332F] text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-[#B79A68] hover:text-[#1c1917] transition-colors"
                        >
                          View Profile
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Guest Profile Side Drawer */}
      {selectedGuest && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setSelectedGuest(null)} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative w-full max-w-md bg-white h-full z-10 p-6 flex flex-col justify-between overflow-y-auto shadow-2xl border-l border-[#E2E6E2]">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E2E6E2] mb-6">
                <div>
                  <span className="text-xs uppercase tracking-widest text-[#B79A68] font-bold">Guest Profile</span>
                  <h3 className="font-serif text-xl font-bold text-[#24332F]">{selectedGuest.fullName}</h3>
                </div>
                <button onClick={() => setSelectedGuest(null)}>
                  <X className="w-5 h-5 text-[#52635D]" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div className="bg-[#EEF1EE] p-4 rounded-xl space-y-2 border border-[#E2E6E2]">
                  <div className="flex items-center gap-2 text-[#52635D]">
                    <Mail className="w-4 h-4 text-[#B79A68]" /> {selectedGuest.email}
                  </div>
                  <div className="flex items-center gap-2 text-[#52635D]">
                    <Phone className="w-4 h-4 text-[#B79A68]" /> {selectedGuest.phone}
                  </div>
                  {selectedGuest.notes && (
                    <div className="pt-2 border-t border-[#E2E6E2] text-[11px] text-[#24332F] font-medium">
                      <strong>Notes:</strong> {selectedGuest.notes}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="font-serif text-sm font-bold text-[#24332F] mb-3">Booking History</h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {selectedGuest.bookings.length === 0 ? (
                      <p className="text-xs text-[#52635D]">No past stays recorded.</p>
                    ) : (
                      selectedGuest.bookings.map((b) => (
                        <div key={b.id} className="p-3 bg-[#F7F7F4] rounded-xl border border-[#E2E6E2] space-y-1">
                          <div className="flex justify-between font-bold text-[#24332F]">
                            <span>{b.bookingNumber}</span>
                            <span>{formatCurrency(b.totalAmount)}</span>
                          </div>
                          <div className="text-[11px] text-[#52635D]">
                            {b.branch.name} • Room #{b.room.roomNumber}
                          </div>
                          <div className="text-[10px] text-[#52635D]">
                            {formatDate(b.checkInDate)} to {formatDate(b.checkOutDate)}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#E2E6E2]">
              <button
                onClick={() => setSelectedGuest(null)}
                className="w-full bg-[#24332F] text-white py-3 rounded-xl font-bold text-xs"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
