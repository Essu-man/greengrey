"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Calendar,
  User,
  MapPin,
  ChevronDown,
  ArrowUpRight,
  Search,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import BookingFlowModal from "@/components/booking/BookingFlowModal";

interface HeaderProps {
  branches?: { id: string; name: string; location?: string }[];
}

export default function Header({ branches = [] }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [branchMenuOpen, setBranchMenuOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [preselectedBranchId, setPreselectedBranchId] = useState<string>("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const isHome = pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setBranchMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Rooms", href: "/rooms" },
    { name: "Amenities", href: "/#amenities" },
    { name: "Contact", href: "/#contact" },
  ];

  const openBookingForBranch = (branchId?: string) => {
    setPreselectedBranchId(branchId || branches[0]?.id || "");
    setBranchMenuOpen(false);
    setMobileMenuOpen(false);
    setBookingModalOpen(true);
  };

  const solidHeader = !isHome || isScrolled;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled ? "px-3 sm:px-6 pt-3" : "px-0 pt-0"
        }`}
      >
        {/* Subtle Top Concierge Bar (Desktop, hidden once scrolled) */}
        {!isScrolled && (
          <div
            className={`hidden lg:block border-b transition-colors duration-300 ${
              solidHeader
                ? "bg-[#17221f] border-white/10 text-white/75"
                : "bg-[#17221f]/60 backdrop-blur-md border-white/10 text-white/80"
            }`}
          >
            <div className="max-w-7xl mx-auto px-6 lg:px-8 h-9 flex items-center justify-between text-[11px] tracking-wide">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 text-[#D8BE8E] font-medium">
                  <MapPin className="w-3 h-3" />
                  Kumasi &amp; Kwabenya (Accra), Ghana
                </span>
                <span className="text-white/25">|</span>
                <span className="text-white/70">24/7 Concierge &amp; Direct Reservations</span>
              </div>

              <div className="flex items-center gap-5">
                <Link
                  href="/booking/lookup"
                  className="inline-flex items-center gap-1.5 hover:text-[#D8BE8E] transition-colors font-medium"
                >
                  <Search className="w-3 h-3" />
                  Track Reservation
                </Link>
                <span className="text-white/25">|</span>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors font-medium"
                >
                  <User className="w-3 h-3" />
                  Staff Portal
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Main Navigation Bar */}
        <div
          className={`mx-auto transition-all duration-300 ${
            isScrolled
              ? "max-w-7xl rounded-2xl bg-[#1E2C28]/92 backdrop-blur-xl border border-[#B79A68]/25 shadow-[0_12px_40px_-10px_rgba(15,24,22,0.55)]"
              : solidHeader
                ? "w-full bg-[#24332F]/95 backdrop-blur-lg border-b border-white/10 shadow-md"
                : "w-full bg-gradient-to-b from-[#17221f]/80 via-[#17221f]/40 to-transparent"
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
            {/* Brand Logo & Wordmark */}
            <Link href="/" className="flex items-center gap-3 group shrink-0">
              <div className="relative w-10 h-10 rounded-xl bg-white p-1.5 shadow-md ring-1 ring-[#C9AE7E]/60 transition-transform duration-300 group-hover:scale-105 flex items-center justify-center">
                <Image
                  src="/logo-icon.png"
                  alt="GreenGray Guest House Logo"
                  width={32}
                  height={32}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-lg sm:text-xl font-bold tracking-[0.06em] text-white leading-none">
                  GREENGRAY
                </span>
                <span className="text-[9px] tracking-[0.26em] uppercase text-[#D8BE8E] font-medium mt-1">
                  Guest House
                </span>
              </div>
            </Link>

            {/* Centered Desktop Navigation Pill */}
            <nav className="hidden lg:flex items-center gap-1 bg-white/[0.06] border border-white/10 rounded-full px-2 py-1.5 backdrop-blur-md">
              {navLinks.slice(0, 1).map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all ${
                      active
                        ? "bg-white/15 text-[#E3C99A] font-semibold"
                        : "text-white/85 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}

              {/* Branches Interactive Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setBranchMenuOpen((prev) => !prev)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all inline-flex items-center gap-1.5 ${
                    branchMenuOpen
                      ? "bg-white/15 text-[#E3C99A]"
                      : "text-white/85 hover:text-white hover:bg-white/10"
                  }`}
                >
                  Branches
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      branchMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {branchMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute left-0 mt-3 w-80 rounded-2xl bg-[#1E2C28]/98 backdrop-blur-xl border border-[#B79A68]/30 shadow-2xl p-2 text-white overflow-hidden"
                    >
                      <div className="px-3 py-2 text-[10px] uppercase tracking-[0.2em] text-[#D8BE8E] font-semibold">
                        Our Locations
                      </div>
                      {branches.length > 0 ? (
                        branches.map((branch) => (
                          <Link
                            key={branch.id}
                            href={`/rooms?branchId=${branch.id}`}
                            onClick={() => setBranchMenuOpen(false)}
                            className="flex items-start justify-between gap-3 p-3 rounded-xl hover:bg-white/10 transition-colors group"
                          >
                            <div>
                              <div className="text-xs font-semibold text-white group-hover:text-[#E3C99A] transition-colors">
                                {branch.name}
                              </div>
                              {branch.location && (
                                <div className="text-[11px] text-white/60 mt-0.5 flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-[#B79A68]" />
                                  {branch.location}
                                </div>
                              )}
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-white/40 group-hover:text-[#D8BE8E] shrink-0 mt-0.5 transition-colors" />
                          </Link>
                        ))
                      ) : (
                        <Link
                          href="/#branches"
                          onClick={() => setBranchMenuOpen(false)}
                          className="block p-3 rounded-xl text-xs text-white/80 hover:bg-white/10"
                        >
                          View All Branches
                        </Link>
                      )}
                      <div className="mt-1 pt-1 border-t border-white/10">
                        <Link
                          href="/#branches"
                          onClick={() => setBranchMenuOpen(false)}
                          className="block px-3 py-2 rounded-lg text-[11px] font-medium text-[#D8BE8E] hover:bg-white/5 text-center"
                        >
                          Compare Both Locations →
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {navLinks.slice(1).map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all ${
                      active
                        ? "bg-white/15 text-[#E3C99A] font-semibold"
                        : "text-white/85 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action CTAs */}
            <div className="hidden lg:flex items-center gap-2.5 shrink-0">
              {isScrolled && (
                <Link
                  href="/booking/lookup"
                  className="text-xs font-medium text-white/80 hover:text-[#E3C99A] px-3 py-2 rounded-full hover:bg-white/10 transition-colors"
                >
                  Track
                </Link>
              )}
              <button
                onClick={() => openBookingForBranch()}
                className="bg-gradient-to-r from-[#C8AC7A] to-[#B0915D] hover:from-[#D5BC8E] hover:to-[#BC9D68] text-[#192320] px-5 py-2.5 rounded-full text-xs font-bold tracking-wide shadow-lg hover:shadow-xl transition-all active:scale-95 inline-flex items-center gap-2 cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                Reserve a Stay
              </button>
            </div>

            {/* Mobile Controls */}
            <div className="lg:hidden flex items-center gap-2">
              <button
                onClick={() => openBookingForBranch()}
                className="bg-gradient-to-r from-[#C8AC7A] to-[#B0915D] text-[#192320] px-3.5 py-2 rounded-full text-xs font-bold shadow-sm"
              >
                Reserve
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-white bg-white/10 hover:bg-white/15 border border-white/10 transition-colors"
                aria-label="Toggle navigation"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 240 }}
              className="fixed right-0 top-0 bottom-0 w-[300px] z-50 bg-[#1B2824] border-l border-[#B79A68]/25 text-white p-6 shadow-2xl lg:hidden flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-white p-1 border border-[#B79A68]/60 flex items-center justify-center">
                      <Image
                        src="/logo-icon.png"
                        alt="GreenGray Guest House Logo"
                        width={28}
                        height={28}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <span className="font-serif font-bold text-base tracking-wide block leading-none">
                        GREENGRAY
                      </span>
                      <span className="text-[9px] uppercase tracking-[0.22em] text-[#D8BE8E]">
                        Guest House
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
                    aria-label="Close navigation"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Primary Links */}
                <nav className="flex flex-col gap-1 mt-5">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`text-sm font-medium py-2.5 px-3.5 rounded-xl transition-colors ${
                        pathname === link.href
                          ? "bg-white/10 text-[#E3C99A] font-semibold"
                          : "text-white/85 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      {link.name}
                    </Link>
                  ))}
                  <Link
                    href="/booking/lookup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm font-medium py-2.5 px-3.5 rounded-xl text-white/85 hover:bg-white/5 hover:text-[#E3C99A] transition-colors flex items-center gap-2"
                  >
                    <Search className="w-4 h-4 text-[#B79A68]" />
                    Track My Booking
                  </Link>
                </nav>

                {/* Branch Quick Links */}
                {branches.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-white/10">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#D8BE8E] font-semibold px-3.5 block mb-2">
                      Our Branches
                    </span>
                    <div className="space-y-1.5">
                      {branches.map((branch) => (
                        <Link
                          key={branch.id}
                          href={`/rooms?branchId=${branch.id}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="block px-3.5 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/5 transition-colors"
                        >
                          <span className="text-xs font-semibold text-white block">
                            {branch.name}
                          </span>
                          {branch.location && (
                            <span className="text-[11px] text-white/60 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-[#B79A68]" />
                              {branch.location}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2.5 pt-6 border-t border-white/10 mt-6">
                <button
                  onClick={() => openBookingForBranch()}
                  className="w-full bg-gradient-to-r from-[#C8AC7A] to-[#B0915D] text-[#192320] py-3 rounded-xl text-sm font-bold shadow-md flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  Reserve a Stay
                </button>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full bg-white/10 text-white/85 hover:text-white py-2.5 rounded-xl text-xs uppercase tracking-wider font-semibold text-center flex items-center justify-center gap-1.5 transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  Staff Portal Login
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Booking Flow Modal Trigger */}
      <BookingFlowModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        initialBranchId={preselectedBranchId}
        branches={branches}
      />
    </>
  );
}
