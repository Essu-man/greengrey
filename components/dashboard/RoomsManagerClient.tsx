"use client";

import { useState } from "react";
import { Plus, Edit, BedDouble, Search, Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { createRoom, updateRoom } from "@/lib/actions/roomActions";
import { useRouter } from "next/navigation";
import { RoomType, RoomStatus } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface RoomItem {
  id: string;
  roomNumber: string;
  name: string;
  type: RoomType;
  basePrice: number;
  capacity: number;
  description: string;
  amenities: string;
  photos: string;
  status: RoomStatus;
  isActive: boolean;
  branchId: string;
  branch: { name: string };
}

interface RoomsManagerClientProps {
  rooms: RoomItem[];
  branches: { id: string; name: string }[];
}

export default function RoomsManagerClient({ rooms = [], branches = [] }: RoomsManagerClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomItem | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Form states
  const [branchId, setBranchId] = useState(branches[0]?.id || "");
  const [roomNumber, setRoomNumber] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState<RoomType>("DELUXE");
  const [basePrice, setBasePrice] = useState(650);
  const [capacity, setCapacity] = useState(2);
  const [description, setDescription] = useState("");
  const [amenitiesInput, setAmenitiesInput] = useState("King Bed, Wi-Fi, Smart TV, AC");
  const [photosInput, setPhotosInput] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [filterBranch, setFilterBranch] = useState("ALL");
  const [filterType, setFilterType] = useState("ALL");

  const filteredRooms = rooms.filter((r) => {
    if (filterBranch !== "ALL" && r.branchId !== filterBranch) return false;
    if (filterType !== "ALL" && r.type !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return r.name.toLowerCase().includes(q) || r.roomNumber.toLowerCase().includes(q);
    }
    return true;
  });

  const handleOpenCreate = () => {
    setEditingRoom(null);
    setRoomNumber("");
    setName("");
    setBasePrice(650);
    setCapacity(2);
    setDescription("");
    setAmenitiesInput("King Bed, Wi-Fi, Smart TV, AC");
    setPhotosInput("");
    setIsActive(true);
    setModalOpen(true);
  };

  const handleOpenEdit = (room: RoomItem) => {
    setEditingRoom(room);
    setBranchId(room.branchId);
    setRoomNumber(room.roomNumber);
    setName(room.name);
    setType(room.type);
    setBasePrice(room.basePrice);
    setCapacity(room.capacity);
    setDescription(room.description);
    try {
      const parsedAmenities = JSON.parse(room.amenities || "[]");
      setAmenitiesInput(Array.isArray(parsedAmenities) ? parsedAmenities.join(", ") : "");
    } catch {
      setAmenitiesInput("");
    }
    try {
      const parsedPhotos = JSON.parse(room.photos || "[]");
      setPhotosInput(Array.isArray(parsedPhotos) ? parsedPhotos.join("\n") : "");
    } catch {
      setPhotosInput("");
    }
    setIsActive(room.isActive);
    setModalOpen(true);
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const parsedAmenities = amenitiesInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedPhotos = photosInput
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingRoom) {
      await updateRoom(editingRoom.id, {
        name,
        type,
        basePrice,
        capacity,
        description,
        amenities: parsedAmenities.length > 0 ? parsedAmenities : ["Wi-Fi", "AC"],
        photos: parsedPhotos,
        isActive,
      });
    } else {
      await createRoom({
        branchId,
        roomNumber,
        name,
        type,
        basePrice,
        capacity,
        description,
        amenities: parsedAmenities.length > 0 ? parsedAmenities : ["King Bed", "Wi-Fi", "Smart TV", "AC"],
        photos: parsedPhotos,
      });
    }

    setLoading(false);
    setModalOpen(false);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#B79A68] font-bold">
            Asset & Inventory Control
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#24332F]">
            Rooms Directory & Specifications
          </h1>
        </div>

        <button
          onClick={handleOpenCreate}
          className="bg-[#24332F] hover:bg-[#1b2724] text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md flex items-center gap-2 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Create New Room
        </button>
      </div>

      {/* Rooms Table */}
      <div className="bg-white rounded-2xl border border-[#E2E6E2] shadow-sm overflow-hidden">
        <div className="p-4 border-b border-[#E2E6E2] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#52635D]" />
            <input
              type="text"
              placeholder="Search room number or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#F7F7F4] border border-[#E2E6E2] rounded-lg text-xs text-[#24332F] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Select value={filterBranch} onValueChange={setFilterBranch}>
              <SelectTrigger className="w-[160px] bg-[#F7F7F4] border border-[#E2E6E2] text-xs font-semibold">
                <SelectValue placeholder="All Branches" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Branches</SelectItem>
                {branches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[160px] bg-[#F7F7F4] border border-[#E2E6E2] text-xs font-semibold">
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
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#24332F] text-white uppercase text-[10px] tracking-wider">
                <th className="p-4">Room #</th>
                <th className="p-4">Title & Type</th>
                <th className="p-4">Branch</th>
                <th className="p-4">Base Rate</th>
                <th className="p-4">Capacity</th>
                <th className="p-4">Cleaning Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1EE]">
              {filteredRooms.map((r) => (
                <tr key={r.id} className="hover:bg-[#F7F7F4] transition-colors">
                  <td className="p-4 font-mono font-bold text-[#24332F] text-sm">#{r.roomNumber}</td>
                  <td className="p-4">
                    <span className="font-bold text-[#24332F] block text-sm">{r.name}</span>
                    <span className="text-[10px] text-[#B79A68] uppercase font-bold">{r.type}</span>
                  </td>
                  <td className="p-4 font-medium text-[#24332F]">{r.branch.name}</td>
                  <td className="p-4 font-serif font-bold text-sm text-[#24332F]">
                    {formatCurrency(r.basePrice)} <span className="text-[10px] font-sans font-normal text-[#52635D]">/night</span>
                  </td>
                  <td className="p-4 text-[#52635D]">{r.capacity} Guests</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        r.status === "CLEAN"
                          ? "bg-[#ebf6f0] text-[#236940] border border-[#c3e8d2]"
                          : r.status === "DIRTY"
                          ? "bg-[#fdf3e7] text-[#a0631f] border border-[#f6d8b6]"
                          : "bg-[#fcebeb] text-[#9e3636] border border-[#f4c2c2]"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleOpenEdit(r)}
                      className="p-1.5 rounded-lg text-[#24332F] hover:bg-[#EEF1EE] transition-colors"
                      title="Edit Room Specs"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setModalOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative bg-white rounded-2xl p-6 max-w-md w-full z-10 space-y-4 border border-[#E2E6E2] shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="font-serif text-xl font-bold text-[#24332F]">
              {editingRoom ? "Edit Room Specifications" : "Create New Room"}
            </h3>

            <form onSubmit={handleSaveRoom} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold uppercase mb-1">Branch</label>
                <Select value={branchId} onValueChange={setBranchId}>
                  <SelectTrigger className="w-full bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium text-xs">
                    <SelectValue placeholder="Select Branch" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase mb-1">Room Number *</label>
                  <input
                    type="text"
                    placeholder="e.g. 105"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase mb-1">Room Category</label>
                  <Select value={type} onValueChange={(val: any) => setType(val)}>
                    <SelectTrigger className="w-full bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium text-xs">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="STANDARD">Standard</SelectItem>
                      <SelectItem value="DELUXE">Deluxe</SelectItem>
                      <SelectItem value="EXECUTIVE">Executive</SelectItem>
                      <SelectItem value="SUITE">Suite</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase mb-1">Room Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Presidential Garden Suite"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase mb-1">Nightly Rate (GHS) *</label>
                  <input
                    type="number"
                    value={basePrice}
                    onChange={(e) => setBasePrice(Number(e.target.value))}
                    className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase mb-1">Max Capacity</label>
                  <input
                    type="number"
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase mb-1">Amenities (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="King Bed, Wi-Fi, AC, Smart TV, Balcony"
                  value={amenitiesInput}
                  onChange={(e) => setAmenitiesInput(e.target.value)}
                  className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase mb-1">Photo URLs (One per line)</label>
                <textarea
                  rows={2}
                  placeholder="https://your-storage-url/room-photo.jpg"
                  value={photosInput}
                  onChange={(e) => setPhotosInput(e.target.value)}
                  className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-mono text-[11px]"
                />
              </div>

              {editingRoom && (
                <label className="flex items-center gap-2 font-medium cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 accent-[#24332F] rounded"
                  />
                  Room is Active &amp; Visible on Public Website
                </label>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 bg-[#EEF1EE] text-[#24332F] py-3 rounded-xl font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-[#24332F] text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Room Specs"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
