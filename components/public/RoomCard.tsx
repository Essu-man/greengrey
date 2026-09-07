"use client";

import { motion } from "framer-motion";
import { Users, Wifi, CheckCircle2, ArrowRight, Eye, Calendar } from "lucide-react";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";

interface RoomCardProps {
  room: {
    id: string;
    roomNumber: string;
    name: string;
    type: string;
    basePrice: number;
    capacity: number;
    description: string;
    amenities: string; // JSON
    photos: string; // JSON
    status: string;
    branch?: { name: string };
  };
  onBookNow?: (roomId: string) => void;
}

export default function RoomCard({ room, onBookNow }: RoomCardProps) {
  let photosList: string[] = [];
  try {
    photosList = JSON.parse(room.photos || "[]");
  } catch (e) {
    photosList = [];
  }
  const mainImage = photosList[0] || "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80";

  let amenitiesList: string[] = [];
  try {
    amenitiesList = JSON.parse(room.amenities || "[]");
  } catch (e) {
    amenitiesList = ["King Bed", "Wi-Fi", "AC"];
  }

  const isAvailable = room.status === "CLEAN";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-white rounded-2xl overflow-hidden border border-[#E2E6E2] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
    >
      <div>
        {/* Room Image */}
        <div className="relative h-60 w-full overflow-hidden bg-[#24332F]">
          <img
            src={mainImage}
            alt={room.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Type & Branch Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            <span className="bg-[#24332F]/90 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-md uppercase tracking-wider">
              {room.type}
            </span>
            {room.branch && (
              <span className="bg-black/60 backdrop-blur-md text-[#B79A68] text-[11px] font-medium px-2.5 py-1 rounded-md">
                {room.branch.name}
              </span>
            )}
          </div>

          {/* Availability Indicator */}
          <div className="absolute top-3 right-3">
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 backdrop-blur-md shadow-md ${
                isAvailable
                  ? "bg-emerald-500/90 text-white"
                  : "bg-amber-500/90 text-white"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              {isAvailable ? "Available" : "Cleaning / Reserved"}
            </span>
          </div>

          {/* Price Tag Overlay */}
          <div className="absolute bottom-3 left-3 text-white">
            <span className="font-serif text-2xl font-bold drop-shadow-md">
              {formatCurrency(room.basePrice)}
            </span>
            <span className="text-xs font-light text-white/80 ml-1">/ night</span>
          </div>
        </div>

        {/* Details Content */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-serif text-xl font-bold text-[#24332F] group-hover:text-[#B79A68] transition-colors">
              {room.name}
            </h3>
            <div className="flex items-center gap-1 text-xs text-[#52635D] font-medium">
              <Users className="w-3.5 h-3.5" />
              {room.capacity} Guests
            </div>
          </div>

          <p className="text-xs text-[#52635D] line-clamp-2 mb-4 leading-relaxed">
            {room.description}
          </p>

          {/* Amenities Pills */}
          <div className="flex flex-wrap gap-1.5 mb-6">
            {amenitiesList.slice(0, 4).map((amt, idx) => (
              <span
                key={idx}
                className="bg-[#EEF1EE] text-[#24332F] text-[11px] px-2.5 py-0.5 rounded-md font-medium"
              >
                {amt}
              </span>
            ))}
            {amenitiesList.length > 4 && (
              <span className="text-[10px] text-[#52635D] self-center">
                +{amenitiesList.length - 4} more
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer Action Buttons */}
      <div className="p-6 pt-0 flex items-center gap-3">
        <Link
          href={`/rooms/${room.id}`}
          className="flex-1 bg-[#EEF1EE] hover:bg-[#E2E6E2] text-[#24332F] py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          View Details
        </Link>

        <button
          onClick={() => onBookNow && onBookNow(room.id)}
          className="flex-1 bg-[#B79A68] hover:bg-[#a18655] text-[#1c1917] py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg transition-all active:scale-95"
        >
          <Calendar className="w-3.5 h-3.5" />
          Book Now
        </button>
      </div>
    </motion.div>
  );
}
