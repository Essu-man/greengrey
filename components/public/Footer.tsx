import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail } from "lucide-react";

export interface FooterBranch {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
}

interface FooterProps {
  branches?: FooterBranch[];
}

const FALLBACK_BRANCHES: FooterBranch[] = [
  {
    id: "kumasi",
    name: "GreenGrey Guest House — Kumasi",
    address: "Kumasi, Ashanti Region, Ghana",
    phone: "+233 24 000 0001",
    email: "kumasi@greengrayguesthouse.com",
  },
  {
    id: "kwabenya",
    name: "GreenGray — Kwabenya (Accra)",
    address: "Kwabenya, Greater Accra, Ghana",
    phone: "+233 20 000 0002",
    email: "kwabenya@greengrayguesthouse.com",
  },
];

export default function Footer({ branches }: FooterProps) {
  const displayBranches = branches && branches.length > 0 ? branches : FALLBACK_BRANCHES;

  return (
    <footer id="contact" className="bg-[#1b2724] text-white pt-16 pb-12 border-t border-[#364943]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white p-1.5 ring-1 ring-[#B79A68]/60 flex items-center justify-center shadow-sm">
                <Image
                  src="/logo-icon.png"
                  alt="GreenGray Guest House Logo"
                  width={32}
                  height={32}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-xl font-bold tracking-tight text-white leading-tight">
                  GREENGRAY
                </span>
                <span className="text-[10px] tracking-widest uppercase text-[#B79A68]">
                  Guest House • Ghana
                </span>
              </div>
            </div>
            <p className="text-sm text-white/70 leading-relaxed font-light">
              Modern boutique hospitality across Kumasi and Kwabenya (Accra). Exceptional comfort, high-speed Wi-Fi, and 24/7 attentive service.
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
                <Link href="/#branches" className="hover:text-[#B79A68] transition-colors">Our Branches</Link>
              </li>
              <li>
                <Link href="/rooms" className="hover:text-[#B79A68] transition-colors">Browse Rooms</Link>
              </li>
              <li>
                <Link href="/booking/lookup" className="hover:text-[#B79A68] transition-colors">Track My Booking</Link>
              </li>
              <li>
                <Link href="/#amenities" className="hover:text-[#B79A68] transition-colors">Amenities &amp; Policies</Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#B79A68] transition-colors">Staff / Admin Login</Link>
              </li>
            </ul>
          </div>

          {/* Dynamic Branch Contacts */}
          {displayBranches.slice(0, 2).map((branch) => (
            <div key={branch.id}>
              <h4 className="font-serif text-lg font-bold text-[#B79A68] mb-4">{branch.name}</h4>
              <ul className="space-y-2.5 text-xs text-white/80">
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#B79A68] shrink-0 mt-0.5" />
                  <span>{branch.address}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#B79A68] shrink-0" />
                  <a href={`tel:${branch.phone.replace(/\s+/g, "")}`} className="hover:text-[#B79A68] transition-colors">
                    {branch.phone}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#B79A68] shrink-0" />
                  <a href={`mailto:${branch.email}`} className="hover:text-[#B79A68] transition-colors">
                    {branch.email}
                  </a>
                </li>
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 border-t border-[#364943] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>© {new Date().getFullYear()} GreenGray Guest House. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-[#B79A68] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#B79A68] transition-colors">
              Terms of Service
            </Link>
            <span>Kumasi &amp; Kwabenya (Accra)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
