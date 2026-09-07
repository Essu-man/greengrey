"use client";

import { useState, useMemo } from "react";
import { SlidersHorizontal, Search, X, Users, MapPin } from "lucide-react";
import RoomCard from "./RoomCard";
import BookingFlowModal from "@/components/booking/BookingFlowModal";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Room {
  id: string;
  roomNumber: string;
  name: string;
  type: string;
  basePrice: number;
  capacity: number;
  description: string;
  amenities: string;
  photos: string;
  status: string;
  branchId: string;
  branch?: { id: string; name: string };
}

interface Branch {
  id: string;
  name: string;
}

interface RoomDirectoryClientProps {
  initialRooms: Room[];
  branches: Branch[];
}

export default function RoomDirectoryClient({ initialRooms = [], branches = [] }: RoomDirectoryClientProps) {
  const [selectedBranch, setSelectedBranch] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [maxPrice, setMaxPrice] = useState<number>(1500);
  const [minGuests, setMinGuests] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);

  // Booking modal state
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState<boolean>(false);

  const filteredRooms = useMemo(() => {
    return initialRooms.filter((room) => {
      if (selectedBranch !== "ALL" && room.branchId !== selectedBranch) return false;
      if (selectedType !== "ALL" && room.type !== selectedType) return false;
      if (room.basePrice > maxPrice) return false;
      if (room.capacity < minGuests) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = room.name.toLowerCase().includes(query);
        const matchesDesc = room.description.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc) return false;
      }
      return true;
    });
  }, [initialRooms, selectedBranch, selectedType, maxPrice, minGuests, searchQuery]);

  const handleBookNow = (roomId: string) => {
    setSelectedRoomId(roomId);
    setBookingModalOpen(true);
  };

  const selectedRoomObj = initialRooms.find(r => r.id === selectedRoomId);

  return (
    <div>
      {/* Search & Filter Bar */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-[#E2E6E2] shadow-sm mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#52635D]" />
          <input
            type="text"
            placeholder="Search room name or features..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-sm text-[#24332F] focus:outline-none focus:ring-2 focus:ring-[#24332F]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#52635D] hover:text-[#24332F]"
            >
              Clear
            </button>
          )}
        </div>

        {/* Desktop Quick Selectors */}
        <div className="hidden lg:flex items-center gap-4 text-xs font-semibold">
          {/* Branch Select */}
          <div className="flex items-center gap-1.5 min-w-[170px]">
            <Select value={selectedBranch} onValueChange={setSelectedBranch}>
              <SelectTrigger>
                <SelectValue placeholder="All Branches" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Branches</SelectItem>
                {branches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Type Select */}
          <div className="min-w-[160px]">
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger>
                <SelectValue placeholder="All Room Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Room Types</SelectItem>
                <SelectItem value="STANDARD">Standard</SelectItem>
                <SelectItem value="DELUXE">Deluxe</SelectItem>
                <SelectItem value="EXECUTIVE">Executive</SelectItem>
                <SelectItem value="SUITE">Suite</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Max Price Slider */}
          <div className="flex items-center gap-2 bg-[#F7F7F4] px-3 py-2 rounded-xl border border-[#E2E6E2]">
            <span>Max Price:</span>
            <span className="text-[#B79A68] font-bold">GHS {maxPrice}</span>
            <input
              type="range"
              min="300"
              max="1500"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-24 accent-[#24332F] cursor-pointer"
            />
          </div>
        </div>

        {/* Mobile Filter Button */}
        <button
          onClick={() => setMobileDrawerOpen(true)}
          className="lg:hidden w-full sm:w-auto bg-[#EEF1EE] text-[#24332F] px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-[#E2E6E2]"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filter Rooms
        </button>
      </div>

      {/* Rooms Grid */}
      {filteredRooms.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-[#E2E6E2] p-8">
          <p className="text-base font-semibold text-[#24332F] mb-2">No matching rooms found</p>
          <p className="text-xs text-[#52635D] mb-6">Try adjusting your filters or price range to discover available suites.</p>
          <button
            onClick={() => {
              setSelectedBranch("ALL");
              setSelectedType("ALL");
              setMaxPrice(1500);
              setMinGuests(1);
              setSearchQuery("");
            }}
            className="bg-[#24332F] text-white px-5 py-2.5 rounded-xl text-xs font-bold"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRooms.map((room) => (
            <RoomCard key={room.id} room={room} onBookNow={handleBookNow} />
          ))}
        </div>
      )}

      {/* Mobile Drawer Filter */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-xs bg-white h-full z-10 p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E2E6E2] mb-6">
                <h3 className="font-serif text-lg font-bold text-[#24332F]">Filter Accommodations</h3>
                <button onClick={() => setMobileDrawerOpen(false)}>
                  <X className="w-5 h-5 text-[#52635D]" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Branch */}
                <div>
                  <label className="block text-xs font-semibold text-[#24332F] uppercase mb-2">
                    Branch Location
                  </label>
                  <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                    <SelectTrigger className="w-full bg-[#F7F7F4] rounded-xl border border-[#E2E6E2] text-sm text-[#24332F] h-auto p-3">
                      <SelectValue placeholder="All Locations" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Locations</SelectItem>
                      {branches.map((b) => (
                        <SelectItem key={b.id} value={b.id}>
                          {b.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Type */}
                <div>
                  <label className="block text-xs font-semibold text-[#24332F] uppercase mb-2">
                    Room Type
                  </label>
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger className="w-full bg-[#F7F7F4] rounded-xl border border-[#E2E6E2] text-sm text-[#24332F] h-auto p-3">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Categories</SelectItem>
                      <SelectItem value="STANDARD">Standard</SelectItem>
                      <SelectItem value="DELUXE">Deluxe</SelectItem>
                      <SelectItem value="EXECUTIVE">Executive</SelectItem>
                      <SelectItem value="SUITE">Suite</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Max Price */}
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-2">
                    <span>Max Price per Night</span>
                    <span className="text-[#B79A68]">GHS {maxPrice}</span>
                  </div>
                  <input
                    type="range"
                    min="300"
                    max="1500"
                    step="50"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-[#24332F]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#E2E6E2]">
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="w-full bg-[#24332F] text-white py-3 rounded-xl text-xs font-bold"
              >
                Apply Filters ({filteredRooms.length} rooms)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      <BookingFlowModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        initialBranchId={selectedRoomObj?.branchId}
        branches={branches}
      />
    </div>
  );
}
