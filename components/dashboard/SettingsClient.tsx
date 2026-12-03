"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, CheckCircle2, Plus, Trash2, Loader2, ShieldCheck, Mail, Building2 } from "lucide-react";
import { saveSystemSettings, sendTestSmtpEmail, type SystemSettings } from "@/lib/actions/settingsActions";
import { updateBranchDetails } from "@/lib/actions/branchActions";
import {
  createPricingRule,
  togglePricingRule,
  deletePricingRule,
} from "@/lib/actions/pricingActions";

interface PricingRuleItem {
  id: string;
  name: string;
  branchId: string | null;
  roomType: string | null;
  multiplier: number;
  weekendOnly: boolean;
  startDate: Date | string | null;
  endDate: Date | string | null;
  isActive: boolean;
  branch?: { id: string; name: string } | null;
}

interface BranchDetailItem {
  id: string;
  code: string;
  name: string;
  location: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  heroImage: string;
  checkInTime: string;
  checkOutTime: string;
}

interface SettingsClientProps {
  initialSettings: SystemSettings;
  pricingRules: PricingRuleItem[];
  branches: BranchDetailItem[];
  firebaseConfigured: boolean;
  smtpConfigured: boolean;
}

export default function SettingsClient({
  initialSettings,
  pricingRules,
  branches,
  firebaseConfigured,
  smtpConfigured,
}: SettingsClientProps) {
  const router = useRouter();

  // General Settings
  const [currency, setCurrency] = useState(initialSettings.currency);
  const [checkInTime, setCheckInTime] = useState(initialSettings.checkInTime);
  const [checkOutTime, setCheckOutTime] = useState(initialSettings.checkOutTime);
  const [autoEmail, setAutoEmail] = useState(initialSettings.autoEmail);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // New Pricing Rule Form
  const [ruleName, setRuleName] = useState("");
  const [ruleBranchId, setRuleBranchId] = useState<string>("ALL");
  const [ruleRoomType, setRuleRoomType] = useState<string>("ALL");
  const [ruleMultiplier, setRuleMultiplier] = useState("1.15");
  const [ruleWeekendOnly, setRuleWeekendOnly] = useState(false);
  const [ruleStartDate, setRuleStartDate] = useState("");
  const [ruleEndDate, setRuleEndDate] = useState("");
  const [addingRule, setAddingRule] = useState(false);

  // SMTP Test Email State
  const [testEmailRecipient, setTestEmailRecipient] = useState("");
  const [sendingTestEmail, setSendingTestEmail] = useState(false);

  // Branch Editor State
  const [branchForms, setBranchForms] = useState<Record<string, BranchDetailItem>>(() =>
    Object.fromEntries(branches.map((b) => [b.id, { ...b }]))
  );
  const [savingBranchId, setSavingBranchId] = useState<string | null>(null);

  const handleSendTestEmail = async () => {
    if (!testEmailRecipient.trim()) return;
    setSendingTestEmail(true);
    setErrorBanner(null);
    const res = await sendTestSmtpEmail(testEmailRecipient);
    setSendingTestEmail(false);
    if (res.success) {
      setSavedBanner(res.message || "Test email sent!");
      setTimeout(() => setSavedBanner(null), 5000);
    } else {
      setErrorBanner(res.error || "Failed to send test email");
    }
  };

  const handleBranchField = (branchId: string, field: keyof BranchDetailItem, value: string) => {
    setBranchForms((prev) => ({
      ...prev,
      [branchId]: {
        ...prev[branchId],
        [field]: value,
      },
    }));
  };

  const handleSaveBranch = async (branchId: string) => {
    const form = branchForms[branchId];
    if (!form) return;
    setSavingBranchId(branchId);
    setErrorBanner(null);
    const res = await updateBranchDetails(branchId, {
      name: form.name,
      location: form.location,
      address: form.address,
      phone: form.phone,
      email: form.email,
      description: form.description,
      heroImage: form.heroImage,
      checkInTime: form.checkInTime,
      checkOutTime: form.checkOutTime,
    });
    setSavingBranchId(null);
    if (res.success) {
      setSavedBanner(`Updated ${form.name}!`);
      router.refresh();
      setTimeout(() => setSavedBanner(null), 3500);
    } else {
      setErrorBanner(res.error || "Failed to update branch");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setErrorBanner(null);

    const res = await saveSystemSettings({
      currency,
      checkInTime,
      checkOutTime,
      autoEmail,
    });

    setSavingSettings(false);
    if (res.success) {
      setSavedBanner("Settings saved to database!");
      router.refresh();
      setTimeout(() => setSavedBanner(null), 3000);
    } else {
      setErrorBanner(res.error || "Failed to save settings");
    }
  };

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingRule(true);
    setErrorBanner(null);

    const res = await createPricingRule({
      name: ruleName,
      branchId: ruleBranchId === "ALL" ? null : ruleBranchId,
      roomType:
        ruleRoomType === "ALL"
          ? null
          : (ruleRoomType as "STANDARD" | "DELUXE" | "EXECUTIVE" | "SUITE"),
      multiplier: parseFloat(ruleMultiplier),
      weekendOnly: ruleWeekendOnly,
      startDate: ruleStartDate || null,
      endDate: ruleEndDate || null,
    });

    setAddingRule(false);
    if (res.success) {
      setRuleName("");
      setRuleMultiplier("1.15");
      setRuleWeekendOnly(false);
      setRuleStartDate("");
      setRuleEndDate("");
      setSavedBanner("Pricing rule added!");
      router.refresh();
      setTimeout(() => setSavedBanner(null), 3000);
    } else {
      setErrorBanner(res.error || "Failed to add pricing rule");
    }
  };

  const handleToggleRule = async (ruleId: string, currentActive: boolean) => {
    setErrorBanner(null);
    const res = await togglePricingRule(ruleId, !currentActive);
    if (!res.success) {
      setErrorBanner(res.error || "Failed to update pricing rule");
    } else {
      router.refresh();
    }
  };

  const handleDeleteRule = async (ruleId: string) => {
    setErrorBanner(null);
    const res = await deletePricingRule(ruleId);
    if (!res.success) {
      setErrorBanner(res.error || "Failed to delete pricing rule");
    } else {
      router.refresh();
    }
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

        {savedBanner && (
          <span className="bg-[#ebf6f0] text-[#236940] border border-[#c3e8d2] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {savedBanner}
          </span>
        )}
      </div>

      {errorBanner && (
        <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
          {errorBanner}
        </div>
      )}

      {/* General Settings Form */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E2E6E2] shadow-sm space-y-6"
      >
        <div>
          <h3 className="font-serif text-lg font-bold text-[#24332F] mb-4">
            General Booking Parameters
          </h3>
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
          <h3 className="font-serif text-lg font-bold text-[#24332F] mb-4">
            Authentication & Gateway Status
          </h3>
          <div className="space-y-3 text-xs">
            <div className="p-4 bg-[#EEF1EE] rounded-xl border border-[#E2E6E2] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#24332F]" />
                <div>
                  <span className="font-bold text-[#24332F] block">Firebase Authentication</span>
                  <span className="text-[11px] text-[#52635D]">
                    {firebaseConfigured
                      ? "Firebase Admin SDK configured — verifying Firebase ID tokens & session cookies"
                      : "Running in signed-cookie dev fallback mode until FIREBASE_* keys are added to .env"}
                  </span>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                  firebaseConfigured
                    ? "bg-emerald-100 text-[#236940]"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {firebaseConfigured ? "FIREBASE ACTIVE" : "DEV FALLBACK"}
              </span>
            </div>

            <div className="p-4 bg-[#EEF1EE] rounded-xl border border-[#E2E6E2] flex items-center justify-between">
              <div>
                <span className="font-bold text-[#24332F] block">Paystack Payment Gateway</span>
                <span className="text-[11px] text-[#52635D]">
                  Paystack integration preserved as configured
                </span>
              </div>
              <span className="bg-emerald-100 text-[#236940] px-2.5 py-1 rounded text-[10px] font-bold">
                CONFIGURED
              </span>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E2E6E2]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-lg font-bold text-[#24332F]">
              SMTP Email Dispatch Settings (Gmail App Password)
            </h3>
            <span
              className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                smtpConfigured
                  ? "bg-emerald-100 text-[#236940]"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {smtpConfigured ? "SMTP LIVE" : "SIMULATED (SET .ENV)"}
            </span>
          </div>
          <div className="space-y-4 text-xs">
            <label className="flex items-center gap-2 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={autoEmail}
                onChange={(e) => setAutoEmail(e.target.checked)}
                className="w-4 h-4 accent-[#24332F] rounded"
              />
              Automatically dispatch acknowledgement, staff alert, approval, confirmation, and cancellation emails
            </label>

            <div className="p-4 bg-[#EEF1EE] rounded-xl border border-[#E2E6E2] flex flex-col sm:flex-row gap-2 sm:items-center">
              <div className="flex-1">
                <input
                  type="email"
                  placeholder="Enter email to send an SMTP delivery test..."
                  value={testEmailRecipient}
                  onChange={(e) => setTestEmailRecipient(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#E2E6E2] rounded-lg text-xs"
                />
              </div>
              <button
                type="button"
                onClick={handleSendTestEmail}
                disabled={sendingTestEmail || !testEmailRecipient.trim()}
                className="bg-[#24332F] hover:bg-[#1b2724] disabled:opacity-50 text-white px-4 py-2.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5"
              >
                {sendingTestEmail ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
                Send Test Email
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E2E6E2] flex justify-end">
          <button
            type="submit"
            disabled={savingSettings}
            className="bg-[#24332F] hover:bg-[#1b2724] text-white px-6 py-3 rounded-xl font-bold text-xs shadow-md flex items-center gap-2"
          >
            {savingSettings ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save System Settings
          </button>
        </div>
      </form>

      {/* Dynamic Pricing Rules Manager (Live Prisma CRUD) */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E2E6E2] shadow-sm space-y-6">
        <div>
          <h3 className="font-serif text-lg font-bold text-[#24332F]">
            Dynamic Seasonal & Weekend Pricing Rules
          </h3>
          <p className="text-xs text-[#52635D] mt-1">
            Active rules are automatically applied when calculating online booking quotes.
          </p>
        </div>

        <div className="space-y-3 text-xs">
          {pricingRules.length === 0 ? (
            <p className="text-[#52635D] bg-[#F7F7F4] p-4 rounded-xl border border-[#E2E6E2]">
              No pricing rules configured yet.
            </p>
          ) : (
            pricingRules.map((rule) => (
              <div
                key={rule.id}
                className="p-4 bg-[#EEF1EE] rounded-xl border border-[#E2E6E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <span className="font-bold text-[#24332F] block">{rule.name}</span>
                  <span className="text-[11px] text-[#52635D]">
                    Multiplier: <strong>x{rule.multiplier.toFixed(2)}</strong> •{" "}
                    {rule.branch?.name || "All Branches"} • {rule.roomType || "All Room Types"}
                    {rule.weekendOnly ? " • Fri/Sat Only" : ""}
                    {rule.startDate || rule.endDate
                      ? ` • ${rule.startDate ? new Date(rule.startDate).toLocaleDateString() : "Any"} – ${
                          rule.endDate ? new Date(rule.endDate).toLocaleDateString() : "Any"
                        }`
                      : ""}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleRule(rule.id, rule.isActive)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-colors ${
                      rule.isActive
                        ? "bg-emerald-100 text-[#236940] hover:bg-emerald-200"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    {rule.isActive ? "ACTIVE" : "PAUSED"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRule(rule.id)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200"
                    title="Delete rule"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add Pricing Rule Form */}
        <form
          onSubmit={handleAddRule}
          className="pt-6 border-t border-[#E2E6E2] space-y-4 text-xs"
        >
          <h4 className="font-bold text-[#24332F] uppercase tracking-wider text-[11px]">
            Add New Pricing Rule
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold uppercase mb-1">Rule Name *</label>
              <input
                type="text"
                placeholder="e.g. December Holiday Peak (+25%)"
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
                required
              />
            </div>

            <div>
              <label className="block font-semibold uppercase mb-1">Multiplier *</label>
              <input
                type="number"
                step="0.05"
                min="0.5"
                max="5"
                value={ruleMultiplier}
                onChange={(e) => setRuleMultiplier(e.target.value)}
                className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-bold"
                required
              />
            </div>

            <div>
              <label className="block font-semibold uppercase mb-1">Branch Scope</label>
              <select
                value={ruleBranchId}
                onChange={(e) => setRuleBranchId(e.target.value)}
                className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
              >
                <option value="ALL">All Branches</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold uppercase mb-1">Room Category</label>
              <select
                value={ruleRoomType}
                onChange={(e) => setRuleRoomType(e.target.value)}
                className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
              >
                <option value="ALL">All Categories</option>
                <option value="STANDARD">Standard</option>
                <option value="DELUXE">Deluxe</option>
                <option value="EXECUTIVE">Executive</option>
                <option value="SUITE">Suite</option>
              </select>
            </div>

            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={ruleWeekendOnly}
                  onChange={(e) => setRuleWeekendOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#24332F] rounded"
                />
                Weekends Only (Fri & Sat)
              </label>
            </div>

            <div>
              <label className="block font-semibold uppercase mb-1">Start Date (Optional)</label>
              <input
                type="date"
                value={ruleStartDate}
                onChange={(e) => setRuleStartDate(e.target.value)}
                className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase mb-1">End Date (Optional)</label>
              <input
                type="date"
                value={ruleEndDate}
                onChange={(e) => setRuleEndDate(e.target.value)}
                className="w-full p-2.5 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl font-medium"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={addingRule}
              className="bg-[#B79A68] hover:bg-[#a18655] text-[#1c1917] px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm"
            >
              {addingRule ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              Add Pricing Rule
            </button>
          </div>
        </form>
      </div>

      {/* Branch Details Manager (Kumasi & Kwabenya) */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E2E6E2] shadow-sm space-y-6">
        <div className="flex items-center gap-2.5">
          <Building2 className="w-5 h-5 text-[#B79A68]" />
          <div>
            <h3 className="font-serif text-lg font-bold text-[#24332F]">
              Branch Directory &amp; Public Contact Details
            </h3>
            <p className="text-xs text-[#52635D]">
              Updates reflect immediately on the public homepage, footer, and booking emails.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {branches.map((branch) => {
            const form = branchForms[branch.id];
            if (!form) return null;
            return (
              <div
                key={branch.id}
                className="p-5 bg-[#F7F7F4] rounded-xl border border-[#E2E6E2] space-y-4 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-base font-bold text-[#24332F]">
                    {form.name}
                  </span>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white border border-[#E2E6E2] text-[#52635D]">
                    {branch.code}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold uppercase mb-1">Branch Name</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => handleBranchField(branch.id, "name", e.target.value)}
                      className="w-full p-2.5 bg-white border border-[#E2E6E2] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase mb-1">City / Location</label>
                    <input
                      type="text"
                      value={form.location}
                      onChange={(e) => handleBranchField(branch.id, "location", e.target.value)}
                      className="w-full p-2.5 bg-white border border-[#E2E6E2] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold uppercase mb-1">Street Address</label>
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => handleBranchField(branch.id, "address", e.target.value)}
                      className="w-full p-2.5 bg-white border border-[#E2E6E2] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={(e) => handleBranchField(branch.id, "phone", e.target.value)}
                      className="w-full p-2.5 bg-white border border-[#E2E6E2] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold uppercase mb-1">Branch Email</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => handleBranchField(branch.id, "email", e.target.value)}
                      className="w-full p-2.5 bg-white border border-[#E2E6E2] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold uppercase mb-1">Hero Image URL</label>
                    <input
                      type="url"
                      value={form.heroImage}
                      onChange={(e) => handleBranchField(branch.id, "heroImage", e.target.value)}
                      className="w-full p-2.5 bg-white border border-[#E2E6E2] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold uppercase mb-1">Branch Description</label>
                    <textarea
                      rows={2}
                      value={form.description}
                      onChange={(e) => handleBranchField(branch.id, "description", e.target.value)}
                      className="w-full p-2.5 bg-white border border-[#E2E6E2] rounded-lg"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={savingBranchId === branch.id}
                    onClick={() => handleSaveBranch(branch.id)}
                    className="bg-[#24332F] hover:bg-[#1b2724] text-white px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-1.5"
                  >
                    {savingBranchId === branch.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    Save Branch Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
