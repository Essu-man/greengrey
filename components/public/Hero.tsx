"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Calendar, Users, MapPin, ArrowRight } from "lucide-react";
import Link from "next/link";
import BookingFlowModal from "@/components/booking/BookingFlowModal";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface BranchOption {
  id: string;
  name: string;
  location: string;
}

interface HeroProps {
  branches: BranchOption[];
  heroTitle?: string;
  heroSubtitle?: string;
}

export default function Hero({
  branches = [],
  heroTitle = "Stay Comfortably. Experience GreenGray.",
  heroSubtitle = "Discover curated tranquility, high-speed connectivity, and warm hospitality across Kumasi & Kwabenya (Accra).",
}: HeroProps) {
  const [selectedBranch, setSelectedBranch] = useState(branches[0]?.id || "");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingModalOpen(true);
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-24 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden bg-[#24332F]">
      {/* Background Image with Dark Vignette Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=2000&q=85"
          alt="Green Gray Guest House"
          className="w-full h-full object-cover object-center scale-105 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#24332F] via-[#24332F]/70 to-[#24332F]/50" />
      </div>

      {/* Main Hero Content */}
      <div className="relative z-10 max-w-5xl mx-auto text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[#B79A68] text-xs font-semibold uppercase tracking-widest mb-6"
        >
          <span className="w-2 h-2 rounded-full bg-[#B79A68] animate-pulse" />
          Boutique Hospitality in Kumasi &amp; Kwabenya (Accra)
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-serif text-4xl sm:text-6xl md:text-7xl font-extrabold text-white tracking-tight leading-[1.1] mb-6 max-w-4xl"
        >
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#F7F7F4] to-[#B79A68]">
            {heroTitle}
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-base sm:text-lg md:text-xl text-white/85 max-w-2xl font-light mb-10 leading-relaxed"
        >
          {heroSubtitle}
        </motion.p>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-4 mb-16"
        >
          <button
            onClick={() => setBookingModalOpen(true)}
            className="w-full sm:w-auto bg-[#B79A68] hover:bg-[#a18655] text-[#1c1917] px-8 py-3.5 rounded-xl font-bold text-base shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-2"
          >
            Book Your Stay
            <ArrowRight className="w-4 h-4" />
          </button>
          <Link
            href="/rooms"
            className="w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white backdrop-blur-md px-8 py-3.5 rounded-xl font-semibold text-base border border-white/20 transition-all text-center"
          >
            Explore Rooms
          </Link>
        </motion.div>

        {/* Premium Instant Search / Booking Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="w-full max-w-4xl bg-[#24332F]/90 backdrop-blur-xl border border-white/15 rounded-2xl p-4 sm:p-6 shadow-2xl"
        >
          <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            {/* Branch Selector */}
            <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#B79A68]/50 transition-all">
              <label className="text-[11px] uppercase font-semibold text-[#B79A68] tracking-wider flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                Branch Location
              </label>
              <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                <SelectTrigger className="bg-transparent border-none p-0 h-auto text-white text-sm font-medium focus:ring-0 shadow-none">
                  <SelectValue placeholder="Select Branch" />
                </SelectTrigger>
                <SelectContent className="bg-[#24332F] text-white border-[#364943]">
                  {branches.map((b) => (
                    <SelectItem key={b.id} value={b.id} className="focus:bg-[#B79A68] focus:text-[#1c1917]">
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Check-in Date */}
            <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#B79A68]/50 transition-all">
              <label className="text-[11px] uppercase font-semibold text-[#B79A68] tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Check-in
              </label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="bg-transparent text-white text-sm font-medium focus:outline-none cursor-pointer [color-scheme:dark]"
              />
            </div>

            {/* Check-out Date */}
            <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#B79A68]/50 transition-all">
              <label className="text-[11px] uppercase font-semibold text-[#B79A68] tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Check-out
              </label>
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="bg-transparent text-white text-sm font-medium focus:outline-none cursor-pointer [color-scheme:dark]"
              />
            </div>

            {/* Guests & Search CTA */}
            <div className="flex items-center gap-2">
              <div className="flex-1 flex flex-col gap-1.5 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#B79A68]/50 transition-all">
                <label className="text-[11px] uppercase font-semibold text-[#B79A68] tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  Guests
                </label>
                <Select value={guests} onValueChange={setGuests}>
                  <SelectTrigger className="bg-transparent border-none p-0 h-auto text-white text-sm font-medium focus:ring-0 shadow-none">
                    <SelectValue placeholder="Guests" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#24332F] text-white border-[#364943]">
                    <SelectItem value="1" className="focus:bg-[#B79A68] focus:text-[#1c1917]">1 Guest</SelectItem>
                    <SelectItem value="2" className="focus:bg-[#B79A68] focus:text-[#1c1917]">2 Guests</SelectItem>
                    <SelectItem value="3" className="focus:bg-[#B79A68] focus:text-[#1c1917]">3 Guests</SelectItem>
                    <SelectItem value="4" className="focus:bg-[#B79A68] focus:text-[#1c1917]">4+ Guests</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <button
                type="submit"
                className="h-full bg-[#B79A68] hover:bg-[#a18655] text-[#1c1917] p-4 rounded-xl font-bold flex items-center justify-center transition-transform hover:scale-105 active:scale-95 shadow-lg"
                title="Search Availability"
              >
                <Search className="w-5 h-5" />
              </button>
            </div>
          </form>
        </motion.div>
      </div>

      <BookingFlowModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        initialBranchId={selectedBranch}
        initialCheckIn={checkIn}
        initialCheckOut={checkOut}
        initialGuests={parseInt(guests)}
        branches={branches}
      />
    </section>
  );
}
