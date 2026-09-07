"use client";

import { Download, BarChart3, TrendingUp, Building2 } from "lucide-react";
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

interface ReportsClientProps {
  branch1Revenue: number;
  branch2Revenue: number;
  branches: Array<{ id: string; name: string }>;
}

const comparisonData = [
  { month: "Jan", "Airport City": 14500, "Ridge Serene": 12800 },
  { month: "Feb", "Airport City": 16200, "Ridge Serene": 13900 },
  { month: "Mar", "Airport City": 18900, "Ridge Serene": 15400 },
  { month: "Apr", "Airport City": 21000, "Ridge Serene": 17800 },
  { month: "May", "Airport City": 19500, "Ridge Serene": 16200 },
  { month: "Jun", "Airport City": 24000, "Ridge Serene": 20100 },
];

export default function ReportsClient({
  branch1Revenue = 0,
  branch2Revenue = 0,
  branches = [],
}: ReportsClientProps) {
  const handleExportCSV = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "Month,Airport City (GHS),Ridge Serene (GHS)\n" +
      comparisonData.map((e) => `${e.month},${e["Airport City"]},${e["Ridge Serene"]}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "greengray_financial_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
          className="bg-[#24332F] text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md flex items-center gap-2"
        >
          <Download className="w-4 h-4" /> Export CSV Report
        </button>
      </div>

      {/* Branch Side-by-Side Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-[#52635D] block uppercase font-semibold">Branch 1: Airport City</span>
            <span className="font-serif text-3xl font-bold text-[#24332F] mt-1 block">
              {formatCurrency(branch1Revenue || 1300)}
            </span>
            <span className="text-xs text-emerald-600 font-bold block mt-1">
              92% Occupancy Rate
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#24332F] text-[#B79A68] flex items-center justify-center font-bold text-xl">
            1
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-[#52635D] block uppercase font-semibold">Branch 2: Ridge Serene</span>
            <span className="font-serif text-3xl font-bold text-[#24332F] mt-1 block">
              {formatCurrency(branch2Revenue || 980)}
            </span>
            <span className="text-xs text-emerald-600 font-bold block mt-1">
              88% Occupancy Rate
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#B79A68] text-[#1c1917] flex items-center justify-center font-bold text-xl">
            2
          </div>
        </div>
      </div>

      {/* Branch Revenue Comparison Graph */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs">
        <div className="mb-6">
          <h3 className="font-serif text-lg font-bold text-[#24332F]">Branch Performance Comparison</h3>
          <p className="text-xs text-[#52635D]">Monthly gross revenue breakdown: Branch One vs Branch Two</p>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF1EE" />
              <XAxis dataKey="month" stroke="#52635D" fontSize={12} />
              <YAxis stroke="#52635D" fontSize={12} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Airport City" fill="#24332F" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Ridge Serene" fill="#B79A68" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
