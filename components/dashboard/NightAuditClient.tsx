"use client";

import { useState } from "react";
import { Moon, ShieldCheck, DollarSign, Calendar, CheckCircle2, Lock, Loader2, FileText } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { runNightAuditClosing } from "@/lib/actions/nightAuditActions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "next/navigation";

interface AuditRecord {
  id: string;
  auditDate: Date | string;
  totalRevenue: number;
  cashTotal: number;
  momoTotal: number;
  cardTotal: number;
  paystackTotal: number;
  occupiedRooms: number;
  totalRooms: number;
  notes?: string | null;
  createdAt: Date | string;
  branch: { name: string };
  staff: { name: string };
}

interface NightAuditClientProps {
  auditHistory: AuditRecord[];
  branches: { id: string; name: string }[];
  staffId: string;
}

export default function NightAuditClient({
  auditHistory = [],
  branches = [],
  staffId,
}: NightAuditClientProps) {
  const [selectedBranchId, setSelectedBranchId] = useState(branches[0]?.id || "");
  const [auditDate, setAuditDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleRunAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    const res = await runNightAuditClosing({
      branchId: selectedBranchId,
      auditDate,
      notes,
      staffId,
    });

    setLoading(false);
    if (res.success) {
      setSuccess(true);
      setNotes("");
      router.refresh();
      setTimeout(() => setSuccess(false), 4000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#B79A68] font-bold">
            End-of-Day Financial Closing
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#24332F]">
            Night Audit & Daily Reconciliation
          </h1>
        </div>

        {success && (
          <span className="bg-[#ebf6f0] text-[#236940] border border-[#c3e8d2] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Night Audit Successfully Executed & Locked!
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Form: Execute Night Audit */}
        <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-[#24332F] font-serif font-bold text-lg border-b border-[#E2E6E2] pb-3">
            <Moon className="w-5 h-5 text-[#B79A68]" />
            Execute Night Audit Closing
          </div>

          <form onSubmit={handleRunAudit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold uppercase text-[#24332F] mb-1">Select Branch Scope</label>
              <Select value={selectedBranchId} onValueChange={setSelectedBranchId}>
                <SelectTrigger className="w-full p-3 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium text-[#24332F] h-auto">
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

            <div>
              <label className="block font-semibold uppercase text-[#24332F] mb-1">Audit Closing Date</label>
              <input
                type="date"
                value={auditDate}
                onChange={(e) => setAuditDate(e.target.value)}
                className="w-full p-3 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium text-[#24332F]"
                required
              />
            </div>

            <div>
              <label className="block font-semibold uppercase text-[#24332F] mb-1">Auditor Notes / Drawer Variance</label>
              <textarea
                rows={3}
                placeholder="e.g. Verified cash drawer balance matches receipt ledger..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-3 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-xs text-[#24332F]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#24332F] hover:bg-[#1b2724] text-white py-3.5 rounded-xl font-bold text-xs shadow-md flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4 text-[#B79A68]" />}
              Run Night Audit & Lock Totals
            </button>
          </form>
        </div>

        {/* Right Table: Past Night Audits History */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E6E2] pb-3">
            <h3 className="font-serif text-lg font-bold text-[#24332F] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#B79A68]" />
              Historical Audit Reports Log
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#24332F] text-white uppercase text-[10px] tracking-wider">
                  <th className="p-3">Audit Date</th>
                  <th className="p-3">Branch</th>
                  <th className="p-3">Revenue (GHS)</th>
                  <th className="p-3">Cash / MoMo / Card</th>
                  <th className="p-3">Audited By</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1EE]">
                {auditHistory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-[#52635D]">
                      No past night audit reports found.
                    </td>
                  </tr>
                ) : (
                  auditHistory.map((a) => (
                    <tr key={a.id} className="hover:bg-[#F7F7F4] transition-colors">
                      <td className="p-3 font-bold text-[#24332F]">{formatDate(a.auditDate)}</td>
                      <td className="p-3 text-[#52635D]">{a.branch.name}</td>
                      <td className="p-3 font-serif font-bold text-[#24332F]">
                        {formatCurrency(a.totalRevenue)}
                      </td>
                      <td className="p-3 text-[11px] text-[#52635D]">
                        Cash: GHS {a.cashTotal} | MoMo: GHS {a.momoTotal}
                      </td>
                      <td className="p-3 font-semibold text-[#24332F]">{a.staff.name}</td>
                      <td className="p-3">
                        <span className="bg-[#ebf6f0] text-[#236940] border border-[#c3e8d2] px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 w-fit">
                          <Lock className="w-3 h-3" /> AUDITED
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
