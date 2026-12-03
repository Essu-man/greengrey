"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Inbox,
  BookmarkCheck,
  BedDouble,
  Sparkles,
  Users,
  CreditCard,
  Moon,
  FileEdit,
  ShieldAlert,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  Menu,
} from "lucide-react";
import { Role, hasPermission } from "@/lib/permissions";
import { useState } from "react";

interface SidebarProps {
  userRole: Role;
  userName: string;
}

export default function Sidebar({ userRole, userName }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, key: "VIEW_DASHBOARD" },
    { name: "PMS Room Grid", href: "/dashboard/calendar", icon: CalendarDays, key: "VIEW_CALENDAR" },
    { name: "Booking Requests", href: "/dashboard/booking-requests", icon: Inbox, key: "MANAGE_REQUESTS" },
    { name: "Bookings & Walk-ins", href: "/dashboard/bookings", icon: BookmarkCheck, key: "MANAGE_BOOKINGS" },
    { name: "Housekeeping", href: "/dashboard/housekeeping", icon: Sparkles, key: "MANAGE_HOUSEKEEPING" },
    { name: "Rooms Management", href: "/dashboard/rooms", icon: BedDouble, key: "MANAGE_ROOMS" },
    { name: "Guest Directory", href: "/dashboard/guests", icon: Users, key: "VIEW_GUESTS" },
    { name: "Payments Ledger", href: "/dashboard/payments", icon: CreditCard, key: "VIEW_PAYMENTS" },
    { name: "Night Audit", href: "/dashboard/night-audit", icon: Moon, key: "VIEW_PAYMENTS" },
    { name: "CMS Manager", href: "/dashboard/cms", icon: FileEdit, key: "MANAGE_CMS" },
    { name: "Staff Management", href: "/dashboard/staff", icon: ShieldAlert, key: "MANAGE_STAFF" },
    { name: "Analytics & Reports", href: "/dashboard/reports", icon: BarChart3, key: "VIEW_REPORTS" },
    { name: "Settings", href: "/dashboard/settings", icon: Settings, key: "MANAGE_SETTINGS" },
  ];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  return (
    <aside
      className={`fixed top-0 left-0 bottom-0 z-30 bg-[#24332F] text-white border-r border-[#364943] transition-all duration-300 flex flex-col justify-between ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      <div>
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#364943]">
          <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-lg bg-white p-1 ring-1 ring-[#B79A68]/60 flex items-center justify-center shrink-0">
              <Image
                src="/logo-icon.png"
                alt="GreenGray Guest House Logo"
                width={28}
                height={28}
                className="w-full h-full object-contain"
              />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-serif text-sm font-bold tracking-tight text-white leading-tight">
                  GREEN GRAY
                </span>
                <span className="text-[9px] tracking-widest uppercase text-[#B79A68]">
                  PMS DASHBOARD
                </span>
              </div>
            )}
          </Link>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors hidden sm:block"
          >
            <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? "rotate-180" : ""}`} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-140px)]">
          {menuItems.map((item) => {
            const isAllowed = hasPermission(userRole, item.key as any);
            if (!isAllowed) return null;

            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? "bg-[#B79A68] text-[#1c1917] font-bold shadow-md"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
                title={collapsed ? item.name : undefined}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-[#1c1917]" : "text-[#B79A68]"}`} />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Footer */}
      <div className="p-3 border-t border-[#364943] bg-[#1b2724]">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <div className="flex flex-col truncate pr-2">
              <span className="text-xs font-bold text-white truncate">{userName}</span>
              <span className="text-[10px] text-[#B79A68] uppercase font-semibold tracking-wider">
                {userRole.replace("_", " ")}
              </span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-red-300 hover:text-white hover:bg-red-500/20 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
