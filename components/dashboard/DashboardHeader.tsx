"use client";

import { Building2, Bell, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface DashboardHeaderProps {
  userRole: string;
  userName: string;
  userBranchName?: string;
  branches: { id: string; name: string }[];
  currentBranchId?: string;
}

export default function DashboardHeader({
  userRole,
  userName,
  userBranchName,
  branches = [],
  currentBranchId = "ALL",
}: DashboardHeaderProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleBranchChange = (branchId: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (branchId === "ALL") {
      params.delete("branchId");
    } else {
      params.set("branchId", branchId);
    }
    router.push(`?${params.toString()}`);
  };

  const isAdmin = userRole === "ADMIN";

  return (
    <header className="h-16 bg-white border-b border-[#E2E6E2] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs">
      {/* Left Title / Branch Indicator */}
      <div className="flex items-center gap-4">
        {isAdmin ? (
          /* Branch Switcher for Admin */
          <div className="flex items-center gap-2 min-w-[220px]">
            <Building2 className="w-4 h-4 text-[#B79A68] shrink-0" />
            <Select value={currentBranchId} onValueChange={handleBranchChange}>
              <SelectTrigger className="border-none bg-[#F7F7F4] shadow-none h-8 font-bold">
                <SelectValue placeholder="Select Branch" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">🌐 All Branches (Aggregated)</SelectItem>
                {branches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    📍 {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : (
          /* Locked Branch Label for FrontDesk / Manager */
          <div className="flex items-center gap-2 bg-[#EEF1EE] text-[#24332F] px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#E2E6E2]">
            <Building2 className="w-4 h-4 text-[#3F7D5A]" />
            <span>Scope: <strong>{userBranchName || "Assigned Branch"}</strong></span>
          </div>
        )}
      </div>

      {/* Right User Bar & Website Link */}
      <div className="flex items-center gap-3">
        <Link
          href="/"
          target="_blank"
          className="hidden sm:flex items-center gap-1.5 text-xs text-[#52635D] hover:text-[#24332F] font-semibold bg-[#F7F7F4] px-3 py-1.5 rounded-lg border border-[#E2E6E2]"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Public Guest Site
        </Link>

        <div className="flex items-center gap-2 pl-3 border-l border-[#E2E6E2]">
          <div className="w-8 h-8 rounded-full bg-[#24332F] text-white flex items-center justify-center font-bold text-xs">
            {userName.charAt(0)}
          </div>
          <div className="hidden md:flex flex-col">
            <span className="text-xs font-bold text-[#24332F]">{userName}</span>
            <span className="text-[10px] text-[#52635D] uppercase">{userRole}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
