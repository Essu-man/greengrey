"use client";

import { useState } from "react";
import { Sparkles, AlertTriangle, CheckCircle2, Clock, RefreshCw, User, Loader2 } from "lucide-react";
import { updateRoomHousekeepingStatus } from "@/lib/actions/bookingActions";
import { useRouter } from "next/navigation";
import { RoomStatus } from "@/lib/types";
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
  type: string;
  status: RoomStatus;
  branch: { name: string };
  housekeeping: Array<{
    createdAt: Date | string;
    notes?: string | null;
    staff?: { name: string } | null;
  }>;
}

interface HousekeepingClientProps {
  rooms: RoomItem[];
  staffId: string;
}

export default function HousekeepingClient({ rooms = [], staffId }: HousekeepingClientProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [notes, setNotes] = useState<string>("");
  const [branchFilter, setBranchFilter] = useState("ALL");
  const router = useRouter();

  const handleStatusChange = async (roomId: string, newStatus: RoomStatus) => {
    setLoadingId(roomId);
    await updateRoomHousekeepingStatus(roomId, newStatus, notes, staffId);
    setLoadingId(null);
    setNotes("");
    router.refresh();
  };

  const branchList = Array.from(new Set(rooms.map(r => r.branch.name)));

  const filteredRooms = rooms.filter((r) => branchFilter === "ALL" || r.branch.name === branchFilter);

  const cleanRooms = filteredRooms.filter((r) => r.status === "CLEAN");
  const dirtyRooms = filteredRooms.filter((r) => r.status === "DIRTY");
  const maintenanceRooms = filteredRooms.filter((r) => r.status === "NEEDS_MAINTENANCE");

  return (
    <div className="space-y-6">
      {/* Banner & Summary */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#B79A68] font-bold">
            Operations & Sanitation
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#24332F]">
            Housekeeping Management Board
          </h1>
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold">
          <Select value={branchFilter} onValueChange={setBranchFilter}>
            <SelectTrigger className="w-[160px] bg-[#F7F7F4] border border-[#E2E6E2] text-xs font-semibold">
              <SelectValue placeholder="All Branches" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Branches</SelectItem>
              {branchList.map((bName) => (
                <SelectItem key={bName} value={bName}>{bName}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <span className="bg-[#ebf6f0] text-[#236940] border border-[#c3e8d2] px-3 py-1.5 rounded-xl">
            🟢 Clean: {cleanRooms.length}
          </span>
          <span className="bg-[#fdf3e7] text-[#a0631f] border border-[#f6d8b6] px-3 py-1.5 rounded-xl">
            🟠 Dirty: {dirtyRooms.length}
          </span>
          <span className="bg-[#fcebeb] text-[#9e3636] border border-[#f4c2c2] px-3 py-1.5 rounded-xl">
            🔴 Maintenance: {maintenanceRooms.length}
          </span>
        </div>
      </div>

      {/* Room Kanban Board Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Column 1: DIRTY ROOMS (High Priority) */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E6E2] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E6E2] pb-3">
            <h3 className="font-serif text-lg font-bold text-[#a0631f] flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500 animate-pulse" />
              Dirty / Pending Clean ({dirtyRooms.length})
            </h3>
          </div>

          <div className="space-y-3">
            {dirtyRooms.length === 0 ? (
              <p className="text-xs text-[#52635D] py-6 text-center">No dirty rooms. All rooms clean!</p>
            ) : (
              dirtyRooms.map((r) => {
                const lastLog = r.housekeeping[0];
                return (
                  <div key={r.id} className="p-4 rounded-xl bg-[#fdf3e7] border border-[#f6d8b6] space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-serif text-base font-bold text-[#24332F]">
                          Room {r.roomNumber} — {r.name}
                        </span>
                        <span className="text-[10px] text-[#52635D] block">{r.branch.name} • {r.type}</span>
                      </div>
                    </div>

                    {lastLog && (
                      <div className="text-[10px] text-[#7a4811] bg-white/60 p-2 rounded-lg border border-amber-200/50">
                        <span>Last updated by: <strong>{lastLog.staff?.name || "Staff"}</strong></span>
                        <span className="block text-[9px] opacity-80">{new Date(lastLog.createdAt).toLocaleString()}</span>
                      </div>
                    )}

                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => handleStatusChange(r.id, "CLEAN")}
                        disabled={loadingId === r.id}
                        className="flex-1 bg-[#3F7D5A] hover:bg-[#2b593f] text-white py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1"
                      >
                        {loadingId === r.id ? <Loader2 className="w-3 h-3 animate-spin" /> : "Mark Clean 🟢"}
                      </button>
                      <button
                        onClick={() => handleStatusChange(r.id, "NEEDS_MAINTENANCE")}
                        disabled={loadingId === r.id}
                        className="bg-red-700 hover:bg-red-800 text-white px-3 py-2 rounded-lg text-xs font-bold"
                        title="Mark Needs Maintenance"
                      >
                        🔴
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Column 2: CLEAN ROOMS */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E6E2] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E6E2] pb-3">
            <h3 className="font-serif text-lg font-bold text-[#236940] flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-600" />
              Clean & Ready ({cleanRooms.length})
            </h3>
          </div>

          <div className="space-y-3">
            {cleanRooms.length === 0 ? (
              <p className="text-xs text-[#52635D] py-6 text-center">No clean rooms available.</p>
            ) : (
              cleanRooms.map((r) => {
                const lastLog = r.housekeeping[0];
                return (
                  <div key={r.id} className="p-4 rounded-xl bg-[#ebf6f0] border border-[#c3e8d2] space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-serif text-base font-bold text-[#24332F]">
                          Room {r.roomNumber} — {r.name}
                        </span>
                        <span className="text-[10px] text-[#52635D] block">{r.branch.name} • {r.type}</span>
                      </div>
                    </div>

                    {lastLog && (
                      <div className="text-[10px] text-[#1b5232] bg-white/60 p-2 rounded-lg border border-emerald-200/50">
                        <span>Last cleaned by: <strong>{lastLog.staff?.name || "Housekeeping Staff"}</strong></span>
                        <span className="block text-[9px] opacity-80">{new Date(lastLog.createdAt).toLocaleString()}</span>
                      </div>
                    )}

                    <button
                      onClick={() => handleStatusChange(r.id, "DIRTY")}
                      disabled={loadingId === r.id}
                      className="w-full bg-[#a0631f] hover:bg-[#7e4c16] text-white py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1"
                    >
                      {loadingId === r.id ? <Loader2 className="w-3 h-3 animate-spin" /> : "Mark Dirty 🟠"}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Column 3: MAINTENANCE ROOMS */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E6E2] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E6E2] pb-3">
            <h3 className="font-serif text-lg font-bold text-[#9e3636] flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-600" />
              Needs Maintenance ({maintenanceRooms.length})
            </h3>
          </div>

          <div className="space-y-3">
            {maintenanceRooms.length === 0 ? (
              <p className="text-xs text-[#52635D] py-6 text-center">No maintenance issues reported.</p>
            ) : (
              maintenanceRooms.map((r) => {
                const lastLog = r.housekeeping[0];
                return (
                  <div key={r.id} className="p-4 rounded-xl bg-[#fcebeb] border border-[#f4c2c2] space-y-3">
                    <div>
                      <span className="font-serif text-base font-bold text-[#24332F]">
                        Room {r.roomNumber} — {r.name}
                      </span>
                      <span className="text-[10px] text-[#52635D] block">{r.branch.name}</span>
                    </div>

                    <button
                      onClick={() => handleStatusChange(r.id, "CLEAN")}
                      disabled={loadingId === r.id}
                      className="w-full bg-[#3F7D5A] hover:bg-[#2b593f] text-white py-2 rounded-lg text-xs font-bold transition-colors"
                    >
                      Resolved → Mark Clean 🟢
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
