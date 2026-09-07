"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, Eye, Search, Filter, Clock, AlertCircle, Loader2 } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { approveBookingRequest, declineBookingRequest } from "@/lib/actions/bookingActions";
import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface RequestItem {
  id: string;
  requestNumber: string;
  roomType: string;
  requestedRoomId?: string | null;
  checkInDate: Date | string;
  checkOutDate: Date | string;
  guestsCount: number;
  totalAmount: number;
  status: string;
  declineReason?: string | null;
  guest: { fullName: string; email: string; phone: string };
  branch: { id: string; name: string };
}

interface RoomItem {
  id: string;
  roomNumber: string;
  name: string;
  type: string;
  basePrice: number;
  branchId: string;
  branch: { name: string };
}

interface BookingRequestsClientProps {
  requests: RequestItem[];
  availableRooms: RoomItem[];
  staffId: string;
}

export default function BookingRequestsClient({
  requests = [],
  availableRooms = [],
  staffId,
}: BookingRequestsClientProps) {
  const [activeTab, setActiveTab] = useState<"ALL" | "PENDING" | "APPROVED" | "DECLINED">("PENDING");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Approve Modal State
  const [selectedApproveRequest, setSelectedApproveRequest] = useState<RequestItem | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");

  // Decline Modal State
  const [selectedDeclineRequest, setSelectedDeclineRequest] = useState<RequestItem | null>(null);
  const [declineReason, setDeclineReason] = useState<string>("Requested dates are fully booked");

  const filteredRequests = requests.filter((r) => {
    if (activeTab !== "ALL" && r.status !== activeTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = r.guest.fullName.toLowerCase().includes(q);
      const matchRef = r.requestNumber.toLowerCase().includes(q);
      if (!matchName && !matchRef) return false;
    }
    return true;
  });

  const handleConfirmApprove = async () => {
    if (!selectedApproveRequest || !selectedRoomId) return;
    setLoading(true);
    const res = await approveBookingRequest(selectedApproveRequest.id, selectedRoomId, staffId);
    setLoading(false);

    if (res.success) {
      setSelectedApproveRequest(null);
      router.refresh();
    }
  };

  const handleConfirmDecline = async () => {
    if (!selectedDeclineRequest) return;
    setLoading(true);
    const res = await declineBookingRequest(selectedDeclineRequest.id, declineReason, staffId);
    setLoading(false);

    if (res.success) {
      setSelectedDeclineRequest(null);
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Filter Tabs */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#B79A68] font-bold">
            Guest Reservations Workflow
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#24332F]">
            Online Booking Requests
          </h1>
        </div>

        {/* Status Filter Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#52635D] font-semibold uppercase hidden sm:inline">Filter Status:</span>
          <Select value={activeTab} onValueChange={(val: any) => setActiveTab(val)}>
            <SelectTrigger className="w-[180px] bg-[#F7F7F4] border border-[#E2E6E2] text-xs font-semibold">
              <SelectValue placeholder="All Requests" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Requests ({requests.length})</SelectItem>
              <SelectItem value="PENDING">Pending ({requests.filter((r) => r.status === "PENDING").length})</SelectItem>
              <SelectItem value="APPROVED">Approved ({requests.filter((r) => r.status === "APPROVED").length})</SelectItem>
              <SelectItem value="DECLINED">Declined ({requests.filter((r) => r.status === "DECLINED").length})</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#E2E6E2] flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#52635D]" />
          <input
            type="text"
            placeholder="Search by guest name or request ref..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#F7F7F4] border border-[#E2E6E2] rounded-lg text-xs text-[#24332F] focus:outline-none"
          />
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-white rounded-2xl border border-[#E2E6E2] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#24332F] text-white uppercase text-[10px] tracking-wider">
                <th className="p-4">Ref #</th>
                <th className="p-4">Guest Info</th>
                <th className="p-4">Branch & Room Category</th>
                <th className="p-4">Dates</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1EE]">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-[#52635D]">
                    No booking requests matching this criteria.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-[#F7F7F4] transition-colors">
                    <td className="p-4 font-mono font-bold text-[#24332F]">{req.requestNumber}</td>
                    <td className="p-4">
                      <span className="font-bold block text-[#24332F] text-sm">{req.guest.fullName}</span>
                      <span className="text-[10px] text-[#52635D]">{req.guest.email} • {req.guest.phone}</span>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-[#24332F] block">{req.branch.name}</span>
                      <span className="text-[10px] text-[#B79A68] font-bold uppercase">{req.roomType}</span>
                    </td>
                    <td className="p-4 text-[#52635D]">
                      {formatDate(req.checkInDate)} to {formatDate(req.checkOutDate)} ({req.guestsCount} guests)
                    </td>
                    <td className="p-4 font-serif font-bold text-sm text-[#24332F]">
                      {formatCurrency(req.totalAmount)}
                    </td>
                    <td className="p-4">
                      {req.status === "PENDING" ? (
                        <span className="bg-[#fef8ec] text-[#9c6c18] border border-[#f7e4be] px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> PENDING
                        </span>
                      ) : req.status === "APPROVED" ? (
                        <span className="bg-[#ebf6f0] text-[#236940] border border-[#c3e8d2] px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> APPROVED
                        </span>
                      ) : (
                        <span className="bg-[#fcf0f0] text-[#a33333] border border-[#f7c9c9] px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1">
                          <XCircle className="w-3 h-3" /> DECLINED
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      {req.status === "PENDING" && (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setSelectedApproveRequest(req);
                              const matchingRoom = availableRooms.find(r => r.branchId === req.branch.id);
                              setSelectedRoomId(matchingRoom ? matchingRoom.id : availableRooms[0]?.id || "");
                            }}
                            className="bg-[#3F7D5A] hover:bg-[#2b593f] text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => setSelectedDeclineRequest(req)}
                            className="bg-[#B95757] hover:bg-[#8f3f3f] text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* APPROVE CONFIRMATION MODAL */}
      {selectedApproveRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setSelectedApproveRequest(null)} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative bg-white rounded-2xl p-6 max-w-md w-full z-10 space-y-4 border border-[#E2E6E2] shadow-2xl">
            <h3 className="font-serif text-xl font-bold text-[#24332F]">Approve Booking Request</h3>
            <p className="text-xs text-[#52635D]">
              Assign an available room to <strong>{selectedApproveRequest.guest.fullName}</strong> for request #{selectedApproveRequest.requestNumber}. Upon approval, an email with Paystack payment instructions will be sent automatically.
            </p>

            <div>
              <label className="block text-xs font-semibold text-[#24332F] uppercase mb-1">Assign Available Room</label>
              <Select value={selectedRoomId} onValueChange={setSelectedRoomId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose Room" />
                </SelectTrigger>
                <SelectContent>
                  {availableRooms
                    .filter(r => r.branchId === selectedApproveRequest.branch.id)
                    .map(r => (
                      <SelectItem key={r.id} value={r.id}>
                        Room {r.roomNumber} — {r.name} ({formatCurrency(r.basePrice)}/night)
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedApproveRequest(null)}
                className="flex-1 bg-[#EEF1EE] text-[#24332F] py-2.5 rounded-xl font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmApprove}
                className="flex-1 bg-[#3F7D5A] hover:bg-[#2b593f] text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Approve & Send Link"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DECLINE CONFIRMATION MODAL */}
      {selectedDeclineRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setSelectedDeclineRequest(null)} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative bg-white rounded-2xl p-6 max-w-md w-full z-10 space-y-4 border border-[#E2E6E2] shadow-2xl">
            <h3 className="font-serif text-xl font-bold text-[#B95757]">Decline Booking Request</h3>
            <p className="text-xs text-[#52635D]">
              Decline request #{selectedDeclineRequest.requestNumber}. The system will automatically generate alternative room and date recommendations for the guest.
            </p>

            <div>
              <label className="block text-xs font-semibold text-[#24332F] uppercase mb-1">Reason for Decline</label>
              <input
                type="text"
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
                className="w-full p-3 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs font-medium text-[#24332F]"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedDeclineRequest(null)}
                className="flex-1 bg-[#EEF1EE] text-[#24332F] py-2.5 rounded-xl font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmDecline}
                className="flex-1 bg-[#B95757] text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Decline Request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
