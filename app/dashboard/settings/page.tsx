"use client";

import { useState } from "react";
import { Settings as SettingsIcon, ShieldCheck, Mail, CreditCard, Save, CheckCircle2 } from "lucide-react";

export default function SettingsPage() {
  const [currency, setCurrency] = useState("GHS");
  const [checkInTime, setCheckInTime] = useState("14:00");
  const [checkOutTime, setCheckOutTime] = useState("11:00");
  const [autoEmail, setAutoEmail] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E6E2] shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#B79A68] font-bold">
            System Preferences
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#24332F]">
            GGMS System Settings
          </h1>
        </div>

        {saved && (
          <span className="bg-[#ebf6f0] text-[#236940] border border-[#c3e8d2] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Settings Saved!
          </span>
        )}
      </div>

      <form onSubmit={handleSaveSettings} className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E2E6E2] shadow-sm space-y-6">
        <div>
          <h3 className="font-serif text-lg font-bold text-[#24332F] mb-4">General Booking Parameters</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold uppercase mb-1">Operating Currency</label>
              <input
                type="text"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-bold text-[#24332F]"
                required
              />
            </div>

            <div>
              <label className="block font-semibold uppercase mb-1">Default Check-in Time</label>
              <input
                type="text"
                value={checkInTime}
                onChange={(e) => setCheckInTime(e.target.value)}
                className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-bold text-[#24332F]"
                required
              />
            </div>

            <div>
              <label className="block font-semibold uppercase mb-1">Default Check-out Time</label>
              <input
                type="text"
                value={checkOutTime}
                onChange={(e) => setCheckOutTime(e.target.value)}
                className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-bold text-[#24332F]"
                required
              />
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E2E6E2]">
          <h3 className="font-serif text-lg font-bold text-[#24332F] mb-4">Paystack Gateway Configuration</h3>
          <div className="space-y-3 text-xs">
            <div className="p-4 bg-[#EEF1EE] rounded-xl border border-[#E2E6E2] flex items-center justify-between">
              <div>
                <span className="font-bold text-[#24332F] block">Paystack Live Webhook & Verification</span>
                <span className="text-[11px] text-[#52635D]">Server-side payment verification endpoint configured</span>
              </div>
              <span className="bg-emerald-100 text-[#236940] px-2.5 py-1 rounded text-[10px] font-bold">CONNECTED</span>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E2E6E2]">
          <h3 className="font-serif text-lg font-bold text-[#24332F] mb-4">SMTP Email Dispatch Settings</h3>
          <div className="space-y-3 text-xs">
            <label className="flex items-center gap-2 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={autoEmail}
                onChange={(e) => setAutoEmail(e.target.checked)}
                className="w-4 h-4 accent-[#24332F] rounded"
              />
              Automatically dispatch approval and receipt emails to guests upon status changes
            </label>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E2E6E2]">
          <h3 className="font-serif text-lg font-bold text-[#24332F] mb-4">Dynamic Seasonal & Weekend Pricing Rules</h3>
          <div className="space-y-3 text-xs">
            <div className="p-4 bg-[#EEF1EE] rounded-xl border border-[#E2E6E2] flex items-center justify-between">
              <div>
                <span className="font-bold text-[#24332F] block">Weekend Luxury Surcharge (+15%)</span>
                <span className="text-[11px] text-[#52635D]">Automatically applies 15% markup to Friday & Saturday night stays</span>
              </div>
              <span className="bg-emerald-100 text-[#236940] px-2.5 py-1 rounded text-[10px] font-bold">ACTIVE</span>
            </div>

            <div className="p-4 bg-[#EEF1EE] rounded-xl border border-[#E2E6E2] flex items-center justify-between">
              <div>
                <span className="font-bold text-[#24332F] block">Ridge Serene Peak Season (+20%)</span>
                <span className="text-[11px] text-[#52635D]">Peak season multiplier applied to executive suites</span>
              </div>
              <span className="bg-emerald-100 text-[#236940] px-2.5 py-1 rounded text-[10px] font-bold">ACTIVE</span>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E2E6E2] flex justify-end">
          <button
            type="submit"
            className="bg-[#24332F] text-white px-6 py-3 rounded-xl font-bold text-xs shadow-md flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Save System Settings
          </button>
        </div>
      </form>
    </div>
  );
}
