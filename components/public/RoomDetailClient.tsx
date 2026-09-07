"use client";

import { useState } from "react";
import { Users, Wifi, ShieldCheck, Calendar, MapPin, CheckCircle, ArrowRight } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import BookingFlowModal from "@/components/booking/BookingFlowModal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface RoomDetailClientProps {
  room: {
    id: string;
    branchId: string;
    roomNumber: string;
    name: string;
    type: string;
    basePrice: number;
    capacity: number;
    description: string;
    amenities: string;
    photos: string;
    status: string;
    branch: { id: string; name: string; location: string; address: string };
  };
  branches: { id: string; name: string }[];
}

export default function RoomDetailClient({ room, branches }: RoomDetailClientProps) {
  let photosList: string[] = [];
  try {
    photosList = JSON.parse(room.photos || "[]");
  } catch (e) {
    photosList = [];
  }

  if (photosList.length === 0) {
    photosList = [
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
    ];
  }

  const [activePhoto, setActivePhoto] = useState(photosList[0]);
  const [checkIn, setCheckIn] = useState(new Date().toISOString().split("T")[0]);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 2);
  const [checkOut, setCheckOut] = useState(tomorrow.toISOString().split("T")[0]);
  const [guests, setGuests] = useState(2);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  let amenitiesList: string[] = [];
  try {
    amenitiesList = JSON.parse(room.amenities || "[]");
  } catch (e) {
    amenitiesList = ["King Bed", "Wi-Fi", "Workstation"];
  }

  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const nights = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)));
  const totalAmount = room.basePrice * nights;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Top Breadcrumb */}
      <div className="text-xs text-[#52635D] mb-6 flex items-center gap-2">
        <a href="/rooms" className="hover:text-[#24332F]">Rooms</a>
        <span>/</span>
        <span className="text-[#24332F] font-semibold">{room.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Gallery & Specifications */}
        <div className="lg:col-span-2 space-y-8">
          {/* Main Hero Photo */}
          <div className="space-y-4">
            <div className="relative h-96 sm:h-[450px] w-full rounded-2xl overflow-hidden bg-[#24332F] border border-[#E2E6E2] shadow-sm">
              <img
                src={activePhoto}
                alt={room.name}
                className="w-full h-full object-cover transition-all duration-500"
              />
              <div className="absolute top-4 left-4 bg-[#24332F]/90 text-white text-xs font-semibold px-3 py-1.5 rounded-md flex items-center gap-1.5 backdrop-blur-md">
                <MapPin className="w-3.5 h-3.5 text-[#B79A68]" />
                {room.branch.name}
              </div>
            </div>

            {/* Thumbnail Carousel */}
            {photosList.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {photosList.map((photo, i) => (
                  <button
                    key={i}
                    onClick={() => setActivePhoto(photo)}
                    className={`relative w-24 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      activePhoto === photo ? "border-[#B79A68] scale-105 shadow-md" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={photo} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Amenities */}
          <div className="bg-white p-8 rounded-2xl border border-[#E2E6E2] shadow-sm space-y-6">
            <div className="flex items-start justify-between border-b border-[#E2E6E2] pb-6">
              <div>
                <span className="text-xs uppercase tracking-widest font-semibold text-[#B79A68] block mb-1">
                  {room.type} SUITE • ROOM {room.roomNumber}
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#24332F]">
                  {room.name}
                </h1>
                <p className="text-xs text-[#52635D] mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {room.branch.address}
                </p>
              </div>

              <div className="text-right">
                <span className="font-serif text-3xl font-bold text-[#24332F] block">
                  {formatCurrency(room.basePrice)}
                </span>
                <span className="text-xs text-[#52635D]">per night</span>
              </div>
            </div>

            <div>
              <h3 className="font-serif text-lg font-bold text-[#24332F] mb-3">Room Overview</h3>
              <p className="text-sm text-[#52635D] leading-relaxed font-light">
                {room.description}
              </p>
            </div>

            <div>
              <h3 className="font-serif text-lg font-bold text-[#24332F] mb-4">Suite Amenities</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {amenitiesList.map((amt, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-[#EEF1EE] px-3.5 py-2 rounded-xl text-xs text-[#24332F] font-medium border border-[#E2E6E2]">
                    <CheckCircle className="w-4 h-4 text-[#3F7D5A]" />
                    {amt}
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-[#E2E6E2]">
              <h3 className="font-serif text-lg font-bold text-[#24332F] mb-2">Check-in & Stay Policies</h3>
              <ul className="text-xs text-[#52635D] space-y-1.5 list-disc list-inside">
                <li>Check-in: 2:00 PM | Check-out: 11:00 AM</li>
                <li>Valid Passport or Ghana Card required at check-in</li>
                <li>No smoking inside room suites</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right Column: Desktop Booking Panel */}
        <div className="space-y-6">
          <div className="sticky top-28 bg-white p-6 sm:p-8 rounded-2xl border border-[#E2E6E2] shadow-xl space-y-6">
            <div className="border-b border-[#E2E6E2] pb-4">
              <span className="text-xs text-[#52635D] block">Price per Night</span>
              <span className="font-serif text-3xl font-bold text-[#24332F]">
                {formatCurrency(room.basePrice)}
              </span>
            </div>

            {/* Date Pickers */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#24332F] mb-1">Check-in Date</label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#F7F7F4] border border-[#E2E6E2] text-sm text-[#24332F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#24332F] mb-1">Check-out Date</label>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#F7F7F4] border border-[#E2E6E2] text-sm text-[#24332F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#24332F] mb-1">Guests</label>
                <Select value={guests.toString()} onValueChange={(val) => setGuests(parseInt(val))}>
                  <SelectTrigger className="w-full p-3 rounded-xl bg-[#F7F7F4] border border-[#E2E6E2] text-sm text-[#24332F] h-auto">
                    <SelectValue placeholder="Guests" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 Guest</SelectItem>
                    <SelectItem value="2">2 Guests</SelectItem>
                    <SelectItem value="3">3 Guests</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Calculation Breakdown */}
            <div className="bg-[#EEF1EE] p-4 rounded-xl text-xs space-y-2 border border-[#E2E6E2]">
              <div className="flex justify-between text-[#52635D]">
                <span>Rate x {nights} night(s):</span>
                <span>{formatCurrency(room.basePrice * nights)}</span>
              </div>
              <div className="flex justify-between text-[#52635D]">
                <span>Taxes & Service Fees:</span>
                <span>Included</span>
              </div>
              <div className="pt-2 border-t border-[#E2E6E2] flex justify-between font-bold text-sm text-[#24332F]">
                <span>Total Amount:</span>
                <span className="font-serif text-lg">{formatCurrency(totalAmount)}</span>
              </div>
            </div>

            <button
              onClick={() => setBookingModalOpen(true)}
              className="w-full bg-[#B79A68] hover:bg-[#a18655] text-[#1c1917] py-3.5 rounded-xl font-bold text-sm shadow-md hover:shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              Continue Booking Request
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-[#52635D] text-center">
              You won't be charged yet. Staff will verify availability.
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#24332F] text-white p-4 border-t border-[#364943] flex items-center justify-between shadow-2xl">
        <div>
          <span className="text-[10px] text-[#B79A68] font-semibold uppercase block">Total ({nights} nights)</span>
          <span className="font-serif text-xl font-bold">{formatCurrency(totalAmount)}</span>
        </div>
        <button
          onClick={() => setBookingModalOpen(true)}
          className="bg-[#B79A68] text-[#1c1917] px-6 py-2.5 rounded-xl font-bold text-xs"
        >
          Book Now
        </button>
      </div>

      <BookingFlowModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        initialBranchId={room.branchId}
        initialCheckIn={checkIn}
        initialCheckOut={checkOut}
        initialGuests={guests}
        branches={branches}
      />
    </div>
  );
}
