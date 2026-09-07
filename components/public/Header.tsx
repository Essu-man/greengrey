"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Menu, X, Calendar, User, PhoneCall, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import BookingFlowModal from "@/components/booking/BookingFlowModal";

interface HeaderProps {
  branches?: { id: string; name: string }[];
}

export default function Header({ branches = [] }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Branches", href: "/#branches" },
    { name: "Rooms", href: "/rooms" },
    { name: "Amenities", href: "/#amenities" },
    { name: "Policies", href: "/#policies" },
    { name: "Contact", href: "/#contact" },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? "bg-[#24332F]/95 backdrop-blur-md border-b border-[#364943] shadow-lg py-3 text-white"
            : "bg-gradient-to-b from-[#24332F]/80 to-transparent py-5 text-white"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-lg bg-[#B79A68] flex items-center justify-center text-[#24332F] font-bold text-xl shadow-md transition-transform group-hover:scale-105">
              GG
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-white leading-tight">
                GREEN GRAY
              </span>
              <span className="text-[10px] tracking-widest uppercase text-[#B79A68] font-medium">
                Guest House
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`transition-colors hover:text-[#B79A68] ${
                  pathname === link.href ? "text-[#B79A68] font-semibold" : "text-white/90"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right Action CTAs */}
          <div className="hidden lg:flex items-center gap-4">
            <Link
              href="/login"
              className="text-xs uppercase tracking-wider font-semibold text-white/80 hover:text-white flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-white/10 transition-all"
            >
              <User className="w-3.5 h-3.5" />
              Staff Login
            </Link>
            <button
              onClick={() => setBookingModalOpen(true)}
              className="bg-[#B79A68] hover:bg-[#a18655] text-[#1c1917] px-5 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg transition-all transform active:scale-95 flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              Book a Room
            </button>
          </div>

          {/* Mobile Hamburger */}
          <div className="lg:hidden flex items-center gap-3">
            <button
              onClick={() => setBookingModalOpen(true)}
              className="bg-[#B79A68] text-[#1c1917] px-3 py-1.5 rounded-md text-xs font-semibold"
            >
              Book
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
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
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-[280px] z-50 bg-[#24332F] border-l border-[#364943] text-white p-6 shadow-2xl lg:hidden flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[#364943]">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-md bg-[#B79A68] flex items-center justify-center text-[#24332F] font-bold text-sm">
                      GG
                    </div>
                    <span className="font-serif font-bold text-lg">GREEN GRAY</span>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1 rounded-md text-white/70 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="flex flex-col gap-4 mt-6">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-base font-medium py-2 px-3 rounded-lg hover:bg-white/5 hover:text-[#B79A68] transition-colors"
                    >
                      {link.name}
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="space-y-3 pt-6 border-t border-[#364943]">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setBookingModalOpen(true);
                  }}
                  className="w-full bg-[#B79A68] text-[#1c1917] py-3 rounded-lg text-sm font-semibold shadow-md flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  Book Your Stay
                </button>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full bg-white/10 text-white/90 hover:text-white py-2.5 rounded-lg text-xs uppercase tracking-wider font-semibold text-center block transition-colors"
                >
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
        branches={branches}
      />
    </>
  );
}
