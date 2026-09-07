"use client";

import { useState } from "react";
import { Search, CreditCard, CheckCircle2, ShieldCheck } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PaymentItem {
  id: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  reference: string;
  createdAt: Date | string;
  guest: { fullName: string; email: string };
  booking: { bookingNumber: string; branch: { name: string } };
}

interface PaymentsClientProps {
  payments: PaymentItem[];
}

export default function PaymentsClient({ payments = [] }: PaymentsClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [methodFilter, setMethodFilter] = useState("ALL");

  const filteredPayments = payments.filter((p) => {
    if (methodFilter !== "ALL" && p.method !== methodFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchRef = p.reference.toLowerCase().includes(q);
      const matchGuest = p.guest.fullName.toLowerCase().includes(q);
      if (!matchRef && !matchGuest) return false;
    }
    return true;
  });

  const totalCollected = filteredPayments.reduce((acc, p) => acc + p.amount, 0);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#B79A68] font-bold">
            Financial Audit & Receipts
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#24332F]">
            Payments Ledger
          </h1>
        </div>

        <div className="bg-[#24332F] text-white px-5 py-3 rounded-2xl flex items-center gap-3 shadow-md">
          <CreditCard className="w-5 h-5 text-[#B79A68]" />
          <div>
            <span className="text-[10px] text-white/70 uppercase block">Filtered Total</span>
            <span className="font-serif text-lg font-bold">{formatCurrency(totalCollected)}</span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#E2E6E2] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#52635D]" />
          <input
            type="text"
            placeholder="Search by Paystack reference or guest..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#F7F7F4] border border-[#E2E6E2] rounded-lg text-xs text-[#24332F] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="text-[#52635D]">Payment Method:</span>
          <Select value={methodFilter} onValueChange={setMethodFilter}>
            <SelectTrigger className="w-[180px] bg-[#F7F7F4] border border-[#E2E6E2] text-xs font-semibold">
              <SelectValue placeholder="All Payment Methods" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Payment Methods</SelectItem>
              <SelectItem value="PAYSTACK">Paystack Online</SelectItem>
              <SelectItem value="CASH">Cash Walk-in</SelectItem>
              <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
              <SelectItem value="CARD">Card POS</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#E2E6E2] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#24332F] text-white uppercase text-[10px] tracking-wider">
                <th className="p-4">Date</th>
                <th className="p-4">Reference</th>
                <th className="p-4">Guest</th>
                <th className="p-4">Booking Ref</th>
                <th className="p-4">Branch</th>
                <th className="p-4">Method</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1EE]">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-[#52635D]">
                    No payment records match your filters.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F7F7F4] transition-colors">
                    <td className="p-4 font-medium text-[#52635D]">{formatDate(p.createdAt)}</td>
                    <td className="p-4 font-mono font-bold text-[#24332F] text-xs">{p.reference}</td>
                    <td className="p-4">
                      <span className="font-bold text-[#24332F] block">{p.guest.fullName}</span>
                      <span className="text-[10px] text-[#52635D]">{p.guest.email}</span>
                    </td>
                    <td className="p-4 font-mono font-semibold text-[#24332F]">{p.booking.bookingNumber}</td>
                    <td className="p-4 text-[#52635D]">{p.booking.branch.name}</td>
                    <td className="p-4 font-semibold text-[#24332F]">
                      <span className="bg-[#EEF1EE] px-2.5 py-1 rounded text-[10px] border border-[#E2E6E2]">
                        {p.method}
                      </span>
                    </td>
                    <td className="p-4 font-serif font-bold text-sm text-[#24332F]">
                      {formatCurrency(p.amount, p.currency)}
                    </td>
                    <td className="p-4">
                      <span className="bg-[#ebf6f0] text-[#236940] border border-[#c3e8d2] px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> SUCCESSFUL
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
  );
}
