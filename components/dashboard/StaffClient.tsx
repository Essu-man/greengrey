"use client";

import { useState } from "react";
import { UserPlus, ShieldAlert, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { createStaffAccount, toggleStaffStatus } from "@/lib/actions/staffActions";
import { useRouter } from "next/navigation";
import { Role } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface StaffItem {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  branch?: { id: string; name: string } | null;
}

interface StaffClientProps {
  staffMembers: StaffItem[];
  branches: { id: string; name: string }[];
}

export default function StaffClient({ staffMembers = [], branches = [] }: StaffClientProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("FRONT_DESK");
  const [branchId, setBranchId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    await createStaffAccount({
      name,
      email,
      passwordHash: password,
      role,
      branchId: role === "ADMIN" ? null : branchId || branches[0]?.id,
    });

    setLoading(false);
    setModalOpen(false);
    setName("");
    setEmail("");
    setPassword("");
    router.refresh();
  };

  const handleToggleActive = async (staffId: string, currentStatus: boolean) => {
    setLoading(true);
    await toggleStaffStatus(staffId, !currentStatus);
    setLoading(false);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#B79A68] font-bold">
            Role-Based Access Control
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#24332F]">
            Staff Accounts & Authorization
          </h1>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="bg-[#24332F] text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" /> Add Staff User
        </button>
      </div>

      {/* Staff Table */}
      <div className="bg-white rounded-2xl border border-[#E2E6E2] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#24332F] text-white uppercase text-[10px] tracking-wider">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Assigned Role</th>
                <th className="p-4">Branch Scope</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1EE]">
              {staffMembers.map((s) => (
                <tr key={s.id} className="hover:bg-[#F7F7F4] transition-colors">
                  <td className="p-4 font-bold text-[#24332F] text-sm">{s.name}</td>
                  <td className="p-4 text-[#52635D]">{s.email}</td>
                  <td className="p-4">
                    <span className="bg-[#B79A68]/20 text-[#24332F] px-2.5 py-1 rounded text-[10px] font-bold uppercase border border-[#B79A68]/30">
                      {s.role.replace("_", " ")}
                    </span>
                  </td>
                  <td className="p-4 text-[#52635D] font-medium">
                    {s.role === "ADMIN" ? "🌐 All Branches (Global)" : s.branch?.name || "Unassigned"}
                  </td>
                  <td className="p-4">
                    {s.isActive ? (
                      <span className="bg-[#ebf6f0] text-[#236940] border border-[#c3e8d2] px-2 py-0.5 rounded text-[10px] font-bold">
                        ACTIVE
                      </span>
                    ) : (
                      <span className="bg-[#fcf0f0] text-[#a33333] border border-[#f7c9c9] px-2 py-0.5 rounded text-[10px] font-bold">
                        INACTIVE
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleToggleActive(s.id, s.isActive)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        s.isActive
                          ? "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                          : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                      }`}
                    >
                      {s.isActive ? "Deactivate Account" : "Activate Account"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE STAFF MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setModalOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative bg-white rounded-2xl p-6 max-w-md w-full z-10 space-y-4 border border-[#E2E6E2] shadow-2xl">
            <h3 className="font-serif text-xl font-bold text-[#24332F]">Create Staff Account</h3>

            <form onSubmit={handleCreateStaff} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold uppercase mb-1">Full Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold uppercase mb-1">Email Address *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold uppercase mb-1">Password *</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase mb-1">Role Permission</label>
                  <Select value={role} onValueChange={(val: any) => setRole(val)}>
                    <SelectTrigger className="w-full bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium text-xs">
                      <SelectValue placeholder="Select Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FRONT_DESK">Front Desk</SelectItem>
                      <SelectItem value="BRANCH_MANAGER">Branch Manager</SelectItem>
                      <SelectItem value="ADMIN">Admin / Owner</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {role !== "ADMIN" && (
                  <div>
                    <label className="block font-semibold uppercase mb-1">Assigned Branch</label>
                    <Select value={branchId} onValueChange={setBranchId}>
                      <SelectTrigger className="w-full bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium text-xs">
                        <SelectValue placeholder="Select Branch" />
                      </SelectTrigger>
                      <SelectContent>
                        {branches.map(b => (
                          <SelectItem key={b.id} value={b.id}>
                            {b.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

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
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
