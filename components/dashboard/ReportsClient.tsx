"use client";

import { Download } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface BranchMetric {
  id: string;
  code: string;
  name: string;
  revenue: number;
  activeRooms: number;
  checkedInCount: number;
  occupancyRate: number;
  totalBookings: number;
}

interface ReportsClientProps {
  branchMetrics: BranchMetric[];
  monthlyData: Array<Record<string, string | number>>;
  branchNames: string[];
}

const CHART_COLORS = ["#24332F", "#B79A68", "#3F7D5A", "#52635D", "#8A6F42"];

export default function ReportsClient({
  branchMetrics = [],
  monthlyData = [],
  branchNames = [],
}: ReportsClientProps) {
  const handleExportCSV = () => {
    const headers = ["Month", ...branchNames.map((n) => `${n} (GHS)`)];
    const rows = monthlyData.map((row) =>
      [row.month, ...branchNames.map((n) => row[n] ?? 0)]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `greengray_financial_report_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#B79A68] font-bold">
            Executive Analytics & Audit
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#24332F]">
            Branch Comparison & Financial Reports
          </h1>
        </div>

        <button
          onClick={handleExportCSV}
          className="bg-[#24332F] hover:bg-[#1b2724] text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md flex items-center gap-2 transition-colors"
        >
          <Download className="w-4 h-4" /> Export CSV Report
        </button>
      </div>

      {/* Dynamic Branch Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {branchMetrics.map((branch, idx) => (
          <div
            key={branch.id}
            className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex items-center justify-between"
          >
            <div>
              <span className="text-xs text-[#52635D] block uppercase font-semibold">
                {branch.name}
              </span>
              <span className="font-serif text-3xl font-bold text-[#24332F] mt-1 block">
                {formatCurrency(branch.revenue)}
              </span>
              <span className="text-xs text-emerald-700 font-bold block mt-1">
                {branch.occupancyRate}% Live Occupancy ({branch.checkedInCount}/{branch.activeRooms} rooms)
              </span>
              <span className="text-[11px] text-[#52635D] block mt-0.5">
                {branch.totalBookings} total active/completed bookings
              </span>
            </div>
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xl text-white shrink-0"
              style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
            >
              {idx + 1}
            </div>
          </div>
        ))}
      </div>

      {/* Branch Revenue Comparison Graph (Real 6-Month Data) */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs">
        <div className="mb-6">
          <h3 className="font-serif text-lg font-bold text-[#24332F]">
            Branch Performance Comparison (Last 6 Months)
          </h3>
          <p className="text-xs text-[#52635D]">
            Actual gross revenue from verified payments grouped by branch and month
          </p>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF1EE" />
              <XAxis dataKey="month" stroke="#52635D" fontSize={12} />
              <YAxis stroke="#52635D" fontSize={12} />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value || 0))}
              />
              <Legend />
              {branchNames.map((name, idx) => (
                <Bar
                  key={name}
                  dataKey={name}
                  fill={CHART_COLORS[idx % CHART_COLORS.length]}
                  radius={[6, 6, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
