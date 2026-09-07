"use client";

import { motion } from "framer-motion";
import {
  Users,
  CalendarCheck,
  LogOut,
  Clock,
  TrendingUp,
  BedDouble,
  DollarSign,
  Activity,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

interface DashboardHomeClientProps {
  kpis: {
    todaysCheckIns: number;
    todaysCheckOuts: number;
    pendingRequests: number;
    occupancyRate: number;
    totalRevenue: number;
    cleanAvailableRooms: number;
    totalRooms: number;
  };
  activityLogs: Array<{
    id: string;
    action: string;
    entity: string;
    newValue?: string | null;
    createdAt: Date | string;
    staff?: { name: string } | null;
  }>;
  upcomingBookings: Array<{
    id: string;
    bookingNumber: string;
    checkInDate: Date | string;
    checkOutDate: Date | string;
    guestsCount: number;
    totalAmount: number;
    bookingStatus: string;
    guest: { fullName: string; email: string };
    room: { name: string; roomNumber: string };
    branch: { name: string };
  }>;
}

const mockChartData = [
  { day: "Mon", occupancy: 65, revenue: 3200 },
  { day: "Tue", occupancy: 70, revenue: 4100 },
  { day: "Wed", occupancy: 85, revenue: 5800 },
  { day: "Thu", occupancy: 80, revenue: 5200 },
  { day: "Fri", occupancy: 95, revenue: 8400 },
  { day: "Sat", occupancy: 98, revenue: 9200 },
  { day: "Sun", occupancy: 90, revenue: 7600 },
];

export default function DashboardHomeClient({
  kpis,
  activityLogs = [],
  upcomingBookings = [],
}: DashboardHomeClientProps) {
  return (
    <div className="space-y-8">
      {/* Top Welcome Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#B79A68] font-bold">
            Green Gray Property Management System
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#24332F]">
            Operations Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/bookings"
            className="bg-[#24332F] text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md hover:bg-[#1b2724] transition-colors flex items-center gap-2"
          >
            + New Walk-in Reservation
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* KPI 1: Today's Check-ins */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white p-5 rounded-2xl border border-[#E2E6E2] shadow-xs flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-[#52635D] uppercase">Check-ins</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#3F7D5A] flex items-center justify-center">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="font-serif text-2xl font-bold text-[#24332F]">{kpis.todaysCheckIns}</span>
            <span className="text-[10px] text-[#52635D] block mt-0.5">Scheduled Today</span>
          </div>
        </motion.div>

        {/* KPI 2: Today's Check-outs */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="bg-white p-5 rounded-2xl border border-[#E2E6E2] shadow-xs flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-[#52635D] uppercase">Check-outs</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <LogOut className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="font-serif text-2xl font-bold text-[#24332F]">{kpis.todaysCheckOuts}</span>
            <span className="text-[10px] text-[#52635D] block mt-0.5">Departures Today</span>
          </div>
        </motion.div>

        {/* KPI 3: Pending Requests */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white p-5 rounded-2xl border border-[#E2E6E2] shadow-xs flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-[#52635D] uppercase">Pending Req</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="font-serif text-2xl font-bold text-[#24332F]">{kpis.pendingRequests}</span>
            <span className="text-[10px] text-[#52635D] block mt-0.5">Needs Staff Review</span>
          </div>
        </motion.div>

        {/* KPI 4: Occupancy % */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="bg-white p-5 rounded-2xl border border-[#E2E6E2] shadow-xs flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-[#52635D] uppercase">Occupancy</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="font-serif text-2xl font-bold text-[#24332F]">{kpis.occupancyRate}%</span>
            <span className="text-[10px] text-[#52635D] block mt-0.5">Current Capacity</span>
          </div>
        </motion.div>

        {/* KPI 5: Available Rooms */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="bg-white p-5 rounded-2xl border border-[#E2E6E2] shadow-xs flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-[#52635D] uppercase">Clean Rooms</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
              <BedDouble className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="font-serif text-2xl font-bold text-[#24332F]">{kpis.cleanAvailableRooms}</span>
            <span className="text-[10px] text-[#52635D] block mt-0.5">Ready for Guests</span>
          </div>
        </motion.div>

        {/* KPI 6: Revenue */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.25 }}
          className="bg-[#24332F] text-white p-5 rounded-2xl border border-[#364943] shadow-md flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-[#B79A68] uppercase">Revenue</span>
            <div className="w-8 h-8 rounded-lg bg-[#B79A68] text-[#1c1917] flex items-center justify-center font-bold">
              ₵
            </div>
          </div>
          <div>
            <span className="font-serif text-xl font-bold">{formatCurrency(kpis.totalRevenue)}</span>
            <span className="text-[10px] text-white/70 block mt-0.5">Verified Paystack/Walk-ins</span>
          </div>
        </motion.div>
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Trend Chart */}
        <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#24332F]">Revenue Overview</h3>
              <p className="text-xs text-[#52635D]">Weekly transaction totals across locations</p>
            </div>
            <span className="text-xs font-bold text-[#3F7D5A] bg-emerald-50 px-2.5 py-1 rounded-full">
              +18.4% vs last week
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockChartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#24332F" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#24332F" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF1EE" />
                <XAxis dataKey="day" stroke="#52635D" fontSize={12} />
                <YAxis stroke="#52635D" fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#24332F" fillOpacity={1} fill="url(#colorRev)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Occupancy Trend Chart */}
        <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#24332F]">Occupancy Rate (%)</h3>
              <p className="text-xs text-[#52635D]">Daily room utilization percentage</p>
            </div>
            <span className="text-xs font-bold text-[#B79A68] bg-[#EEF1EE] px-2.5 py-1 rounded-full">
              Avg 85% Occupancy
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF1EE" />
                <XAxis dataKey="day" stroke="#52635D" fontSize={12} />
                <YAxis stroke="#52635D" fontSize={12} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="occupancy" fill="#B79A68" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Activity Timeline & Upcoming Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Activity Timeline */}
        <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs">
          <div className="flex items-center justify-between mb-6 border-b border-[#E2E6E2] pb-4">
            <h3 className="font-serif text-lg font-bold text-[#24332F] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#B79A68]" />
              Staff Activity Feed
            </h3>
          </div>

          <div className="space-y-4">
            {activityLogs.length === 0 ? (
              <p className="text-xs text-[#52635D] text-center py-6">No recent logs recorded.</p>
            ) : (
              activityLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-3 text-xs border-b border-[#EEF1EE] pb-3 last:border-0">
                  <div className="w-7 h-7 rounded-full bg-[#EEF1EE] text-[#24332F] flex items-center justify-center shrink-0 font-bold">
                    {log.staff?.name.charAt(0) || "S"}
                  </div>
                  <div>
                    <div className="font-semibold text-[#24332F]">
                      {log.staff?.name || "Staff"} — <span className="font-bold text-[#B79A68]">{log.action}</span>
                    </div>
                    <p className="text-[#52635D] text-[11px] mt-0.5">{log.newValue}</p>
                    <span className="text-[10px] text-[#52635D]/70 block mt-1">
                      {formatDate(log.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Check-ins Table */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs">
          <div className="flex items-center justify-between mb-6 border-b border-[#E2E6E2] pb-4">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#24332F]">Upcoming Arrivals & Stays</h3>
              <p className="text-xs text-[#52635D]">Guests confirmed for check-in</p>
            </div>
            <Link
              href="/dashboard/bookings"
              className="text-xs font-bold text-[#24332F] hover:text-[#B79A68] transition-colors"
            >
              View All Bookings →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E2E6E2] text-[#52635D] uppercase text-[10px] tracking-wider bg-[#F7F7F4]">
                  <th className="p-3">Ref</th>
                  <th className="p-3">Guest</th>
                  <th className="p-3">Room</th>
                  <th className="p-3">Dates</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1EE]">
                {upcomingBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-6 text-[#52635D]">
                      No upcoming bookings found.
                    </td>
                  </tr>
                ) : (
                  upcomingBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#F7F7F4] transition-colors">
                      <td className="p-3 font-mono font-bold text-[#24332F]">{b.bookingNumber}</td>
                      <td className="p-3">
                        <span className="font-bold block text-[#24332F]">{b.guest.fullName}</span>
                        <span className="text-[10px] text-[#52635D]">{b.guest.email}</span>
                      </td>
                      <td className="p-3">
                        <span className="font-medium text-[#24332F]">{b.room.name}</span>
                        <span className="text-[10px] text-[#52635D] block">Room #{b.room.roomNumber}</span>
                      </td>
                      <td className="p-3 text-[#52635D]">
                        {formatDate(b.checkInDate)} to {formatDate(b.checkOutDate)}
                      </td>
                      <td className="p-3 font-serif font-bold text-[#24332F]">
                        {formatCurrency(b.totalAmount)}
                      </td>
                      <td className="p-3">
                        <span className="bg-[#ebf6f0] text-[#236940] border border-[#c3e8d2] px-2 py-0.5 rounded text-[10px] font-bold">
                          {b.bookingStatus}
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
