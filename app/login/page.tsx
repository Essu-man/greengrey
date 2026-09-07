"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight, ShieldCheck, KeyRound, Loader2 } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("admin@greengray.com");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Call authentication endpoint
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      setLoading(false);

      if (data.success) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setError(data.error || "Invalid credentials");
      }
    } catch (err) {
      setLoading(false);
      setError("Failed to connect to authentication server");
    }
  };

  const setDemoRole = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen bg-[#24332F] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white text-[#24332F] rounded-2xl shadow-2xl overflow-hidden border border-white/10">
        {/* Header */}
        <div className="bg-[#1b2724] text-white p-8 text-center border-b border-[#364943]">
          <div className="w-12 h-12 rounded-xl bg-[#B79A68] flex items-center justify-center text-[#24332F] font-bold text-2xl mx-auto mb-3 shadow-lg">
            GG
          </div>
          <h1 className="font-serif text-2xl font-bold tracking-tight">Staff Portal Login</h1>
          <p className="text-xs text-[#B79A68] mt-1 font-medium">Green Gray Guest House PMS</p>
        </div>

        <div className="p-8 space-y-6">
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase text-[#24332F] mb-1">
                Staff Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#52635D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#24332F] focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#24332F] mb-1">
                Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#52635D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[#F7F7F4] border border-[#E2E6E2] rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#24332F] focus:outline-none"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#24332F] hover:bg-[#1b2724] text-white py-3.5 rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Sign In to Dashboard"}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Quick Demo Login Preset Buttons */}
          <div className="pt-4 border-t border-[#E2E6E2]">
            <span className="text-[11px] font-semibold text-[#52635D] block mb-2 text-center uppercase tracking-wider">
              Quick Test Demo Logins
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setDemoRole("admin@greengray.com", "admin123")}
                className="p-2 bg-[#EEF1EE] hover:bg-[#E2E6E2] rounded-lg text-[10px] font-bold text-[#24332F] text-center"
              >
                👑 Admin
              </button>
              <button
                type="button"
                onClick={() => setDemoRole("manager1@greengray.com", "manager123")}
                className="p-2 bg-[#EEF1EE] hover:bg-[#E2E6E2] rounded-lg text-[10px] font-bold text-[#24332F] text-center"
              >
                🏨 Manager
              </button>
              <button
                type="button"
                onClick={() => setDemoRole("frontdesk1@greengray.com", "frontdesk123")}
                className="p-2 bg-[#EEF1EE] hover:bg-[#E2E6E2] rounded-lg text-[10px] font-bold text-[#24332F] text-center"
              >
                🛎️ Front Desk
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
