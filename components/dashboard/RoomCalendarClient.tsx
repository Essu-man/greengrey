"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, X, User, Phone, Mail, BedDouble } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";

interface RoomCalendarClientProps {
  rooms: Array<{
    id: string;
    roomNumber: string;
    name: string;
    type: string;
    status: string;
    branch: { name: string };
  }>;
  bookings: Array<{
    id: string;
    bookingNumber: string;
    roomId: string;
    checkInDate: Date | string;
    checkOutDate: Date | string;
    bookingStatus: string;
    totalAmount: number;
    guest: { fullName: string; email: string; phone: string };
  }>;
}

export default function RoomCalendarClient({ rooms = [], bookings = [] }: RoomCalendarClientProps) {
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);

  // Generate 10 consecutive date columns starting from startDate
  const dateColumns = Array.from({ length: 10 }).map((_, i) => {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    return d;
  });

  const handlePrevDays = () => {
    const newD = new Date(startDate);
    newD.setDate(startDate.getDate() - 7);
    setStartDate(newD);
  };

  const handleNextDays = () => {
    const newD = new Date(startDate);
    newD.setDate(startDate.getDate() + 7);
    setStartDate(newD);
  };

  const isToday = (d: Date) => {
    const now = new Date();
    return d.toDateString() === now.toDateString();
  };

  // Helper to find if a room has a booking on a specific date
  const getCellBooking = (roomId: string, date: Date) => {
    return bookings.find((b) => {
      if (b.roomId !== roomId) return false;
      const start = new Date(b.checkInDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(b.checkOutDate);
      end.setHours(0, 0, 0, 0);
      const target = new Date(date);
      target.setHours(0, 0, 0, 0);
      return target >= start && target < end;
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#B79A68] font-bold">
            Property Management System
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#24332F]">
            Occupancy Room Grid Calendar
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrevDays}
            className="p-2 rounded-xl bg-[#EEF1EE] text-[#24332F] hover:bg-[#E2E6E2] transition-colors"
            title="Previous Days"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setStartDate(new Date())}
            className="px-3 py-2 rounded-xl bg-[#24332F] text-white text-xs font-bold shadow-xs"
          >
            Today
          </button>
          <button
            onClick={handleNextDays}
            className="p-2 rounded-xl bg-[#EEF1EE] text-[#24332F] hover:bg-[#E2E6E2] transition-colors"
            title="Next Days"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid Status Legend */}
      <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-[#52635D] bg-white p-4 rounded-xl border border-[#E2E6E2]">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-emerald-600" />
          <span>Confirmed / Occupied (Booked)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-[#EEF1EE] border border-[#E2E6E2]" />
          <span>Clean Available (Free)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-amber-500" />
          <span>Dirty / Needs Cleaning</span>
        </div>
      </div>

      {/* Main PMS Grid Container */}
      <div className="bg-white rounded-2xl border border-[#E2E6E2] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[#24332F] text-white">
                <th className="p-4 w-56 sticky left-0 z-20 bg-[#24332F] border-r border-[#364943]">
                  Room & Branch
                </th>
                {dateColumns.map((d, i) => (
                  <th
                    key={i}
                    className={`p-3 text-center min-w-[100px] border-r border-[#364943] ${
                      isToday(d) ? "bg-[#B79A68] text-[#1c1917] font-bold" : ""
                    }`}
                  >
                    <span className="block text-[10px] uppercase font-semibold opacity-80">
                      {d.toLocaleDateString("en-US", { weekday: "short" })}
                    </span>
                    <span className="font-serif text-sm font-bold">
                      {d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6E2]">
              {rooms.map((r) => (
                <tr key={r.id} className="hover:bg-[#F7F7F4] transition-colors">
                  {/* Room Label */}
                  <td className="p-4 sticky left-0 z-10 bg-white border-r border-[#E2E6E2] shadow-xs">
                    <span className="font-bold text-[#24332F] block text-sm">
                      Room {r.roomNumber} — {r.name}
                    </span>
                    <span className="text-[10px] text-[#52635D] flex items-center gap-1">
                      <BedDouble className="w-3 h-3 text-[#B79A68]" />
                      {r.type} • {r.branch.name}
                    </span>
                  </td>

                  {/* Date Grid Cells */}
                  {dateColumns.map((colDate, idx) => {
                    const booking = getCellBooking(r.id, colDate);
                    const isDirty = r.status === "DIRTY";

                    return (
                      <td key={idx} className="p-1 border-r border-[#EEF1EE] text-center align-middle">
                        {booking ? (
                          <button
                            onClick={() => setSelectedBooking(booking)}
                            className="w-full h-12 rounded-lg bg-emerald-700 text-white p-1 flex flex-col items-center justify-center font-bold text-[10px] shadow-xs hover:bg-emerald-800 transition-colors"
                          >
                            <span className="truncate w-full">{booking.guest.fullName}</span>
                            <span className="text-[9px] opacity-80">{booking.bookingNumber}</span>
                          </button>
                        ) : isDirty ? (
                          <div className="w-full h-12 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 flex items-center justify-center font-bold text-[10px]">
                            DIRTY
                          </div>
                        ) : (
                          <div className="w-full h-12 rounded-lg bg-[#EEF1EE]/50 hover:bg-[#EEF1EE] flex items-center justify-center text-[10px] text-[#52635D]/60 font-medium">
                            FREE
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Side Drawer */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setSelectedBooking(null)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-md bg-white h-full z-10 p-6 flex flex-col justify-between overflow-y-auto shadow-2xl border-l border-[#E2E6E2]">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E2E6E2] mb-6">
                <div>
                  <span className="text-xs uppercase tracking-wider text-[#B79A68] font-bold">Booking Details</span>
                  <h3 className="font-serif text-xl font-bold text-[#24332F]">{selectedBooking.bookingNumber}</h3>
                </div>
                <button onClick={() => setSelectedBooking(null)}>
                  <X className="w-5 h-5 text-[#52635D]" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div className="bg-[#EEF1EE] p-4 rounded-xl space-y-2 border border-[#E2E6E2]">
                  <div className="flex items-center gap-2 font-bold text-[#24332F] text-sm">
                    <User className="w-4 h-4 text-[#B79A68]" />
                    {selectedBooking.guest.fullName}
                  </div>
                  <div className="flex items-center gap-2 text-[#52635D]">
                    <Mail className="w-3.5 h-3.5" />
                    {selectedBooking.guest.email}
                  </div>
                  <div className="flex items-center gap-2 text-[#52635D]">
                    <Phone className="w-3.5 h-3.5" />
                    {selectedBooking.guest.phone}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between py-2 border-b border-[#EEF1EE]">
                    <span className="text-[#52635D]">Booking Status:</span>
                    <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {selectedBooking.bookingStatus}
                    </span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-[#EEF1EE]">
                    <span className="text-[#52635D]">Check-in Date:</span>
                    <span className="font-medium text-[#24332F]">{formatDate(selectedBooking.checkInDate)}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-[#EEF1EE]">
                    <span className="text-[#52635D]">Check-out Date:</span>
                    <span className="font-medium text-[#24332F]">{formatDate(selectedBooking.checkOutDate)}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-[#EEF1EE]">
                    <span className="text-[#52635D]">Total Paid:</span>
                    <span className="font-serif font-bold text-sm text-[#24332F]">{formatCurrency(selectedBooking.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#E2E6E2]">
              <button
                onClick={() => setSelectedBooking(null)}
                className="w-full bg-[#24332F] text-white py-3 rounded-xl font-bold text-xs"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
