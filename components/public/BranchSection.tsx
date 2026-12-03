"use client";

import { motion } from "framer-motion";
import { MapPin, Wifi, ShieldCheck, Coffee, ArrowRight, Star } from "lucide-react";
import Link from "next/link";

interface Branch {
  id: string;
  code: string;
  name: string;
  location: string;
  address: string;
  heroImage: string;
  description: string;
  amenities: string; // JSON
  rooms?: { basePrice: number }[];
}

interface BranchSectionProps {
  branches: Branch[];
}

export default function BranchSection({ branches = [] }: BranchSectionProps) {
  return (
    <section id="branches" className="py-24 bg-[#F7F7F4] text-[#24332F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#B79A68] bg-[#EEF1EE] px-3.5 py-1.5 rounded-full border border-[#E2E6E2]">
            Our Locations
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#24332F] mt-4 mb-4">
            Two Welcoming Branches in Ghana
          </h2>
          <p className="text-base sm:text-lg text-[#52635D] font-light">
            Whether you are visiting the Ashanti Region at GreenGrey Guest House — Kumasi or staying in Northern Accra at GreenGray — Kwabenya, expect serene comfort every night.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {branches.map((branch, idx) => {
            let amenitiesList: string[] = [];
            try {
              amenitiesList = JSON.parse(branch.amenities || "[]");
            } catch (e) {
              amenitiesList = ["Wi-Fi", "Breakfast", "24/7 Security"];
            }

            return (
              <motion.div
                key={branch.id}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.2 }}
                className="bg-white rounded-2xl overflow-hidden border border-[#E2E6E2] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group"
              >
                {/* Image Banner */}
                <div className="relative h-72 w-full overflow-hidden bg-[#24332F]">
                  <img
                    src={branch.heroImage}
                    alt={branch.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  <div className="absolute top-4 left-4 bg-[#24332F]/90 backdrop-blur-md text-white text-xs font-semibold px-3 py-1.5 rounded-md flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#B79A68]" />
                    {branch.location}
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="font-serif text-2xl font-bold drop-shadow-md">
                      {branch.name}
                    </h3>
                    <p className="text-xs text-white/80 font-light mt-0.5">
                      {branch.address}
                    </p>
                  </div>
                </div>

                {/* Content Body */}
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-sm text-[#52635D] leading-relaxed mb-6">
                      {branch.description}
                    </p>

                    {/* Amenities Tags */}
                    <div className="mb-8">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#52635D] block mb-3">
                        Featured Branch Amenities
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {amenitiesList.slice(0, 5).map((amenity, i) => (
                          <span
                            key={i}
                            className="bg-[#EEF1EE] text-[#24332F] text-xs px-3 py-1 rounded-full border border-[#E2E6E2] font-medium"
                          >
                            {amenity}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row */}
                  <div className="pt-6 border-t border-[#E2E6E2] flex items-center justify-between">
                    <div>
                      <span className="text-xs text-[#52635D] block">Starting from</span>
                      <span className="font-serif text-2xl font-bold text-[#24332F]">
                        GHS{" "}
                        {branch.rooms && branch.rooms.length > 0
                          ? Math.min(...branch.rooms.map((r) => r.basePrice)).toLocaleString()
                          : "420"}{" "}
                        <span className="text-xs font-sans font-normal text-[#52635D]">/ night</span>
                      </span>
                    </div>

                    <Link
                      href={`/rooms?branchId=${branch.id}`}
                      className="bg-[#24332F] hover:bg-[#1b2724] text-white px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all group-hover:bg-[#B79A68] group-hover:text-[#1c1917]"
                    >
                      View Branch Rooms
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
