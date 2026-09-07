import Link from "next/link";
import { MapPin, Phone, Mail, Clock, ShieldCheck, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#1b2724] text-white pt-16 pb-12 border-t border-[#364943]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-lg bg-[#B79A68] flex items-center justify-center text-[#24332F] font-bold text-xl">
                GG
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-xl font-bold tracking-tight text-white leading-tight">
                  GREEN GRAY
                </span>
                <span className="text-[10px] tracking-widest uppercase text-[#B79A68]">
                  Guest House Management
                </span>
              </div>
            </div>
            <p className="text-sm text-white/70 leading-relaxed font-light">
              Experience modern boutique hospitality across Cantonments & Ridge Hills, Accra. Exceptional comfort, high-speed Wi-Fi, and 24/7 personalized service.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-serif text-lg font-bold text-[#B79A68] mb-4">Quick Navigation</h4>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/" className="hover:text-[#B79A68] transition-colors">Home</Link>
              </li>
              <li>
                <Link href="/#branches" className="hover:text-[#B79A68] transition-colors">Branches</Link>
              </li>
              <li>
                <Link href="/rooms" className="hover:text-[#B79A68] transition-colors">Browse Rooms</Link>
              </li>
              <li>
                <Link href="/#amenities" className="hover:text-[#B79A68] transition-colors">Amenities & Policies</Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#B79A68] transition-colors">Staff / Admin Login</Link>
              </li>
            </ul>
          </div>

          {/* Branch 1 Contact */}
          <div>
            <h4 className="font-serif text-lg font-bold text-[#B79A68] mb-4">Airport City Branch</h4>
            <ul className="space-y-2.5 text-xs text-white/80">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#B79A68] shrink-0 mt-0.5" />
                14 Liberation Road, Cantonments, Accra
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#B79A68] shrink-0" />
                +233 24 123 4567
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#B79A68] shrink-0" />
                airport@greengrayguesthouse.com
              </li>
            </ul>
          </div>

          {/* Branch 2 Contact */}
          <div>
            <h4 className="font-serif text-lg font-bold text-[#B79A68] mb-4">Ridge Serene Branch</h4>
            <ul className="space-y-2.5 text-xs text-white/80">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#B79A68] shrink-0 mt-0.5" />
                8 Independence Avenue, Ridge, Accra
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#B79A68] shrink-0" />
                +233 20 987 6543
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#B79A68] shrink-0" />
                ridge@greengrayguesthouse.com
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-[#364943] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>© {new Date().getFullYear()} Green Gray Guest House. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Paystack Secure Payments</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
