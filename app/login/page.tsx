"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Mail, ArrowRight, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { getFirebaseClientAuth, isFirebaseClientConfigured } from "@/lib/firebase/client";

export default function LoginPage() {
  const firebaseEnabled = isFirebaseClientConfigured();
  const showDevHelpers = process.env.NODE_ENV === "development" && !firebaseEnabled;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let res: Response;
      const firebaseAuth = getFirebaseClientAuth();

      if (firebaseAuth) {
        // Authenticate via Firebase Auth, then exchange ID token for an HttpOnly session cookie
        const credential = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
        const idToken = await credential.user.getIdToken();

        res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
        });
      } else {
        // Dev fallback when Firebase env vars are not yet configured
        res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        });
      }

      const data = await res.json();
      setLoading(false);

      if (data.success) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setError(data.error || "Invalid credentials");
      }
    } catch (err: unknown) {
      setLoading(false);
      const message =
        err instanceof Error && err.message.includes("auth/")
          ? "Invalid email or password"
          : "Failed to connect to authentication server";
      setError(message);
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
          <div className="w-14 h-14 rounded-2xl bg-white p-2 ring-1 ring-[#B79A68]/70 flex items-center justify-center mx-auto mb-3 shadow-lg">
            <Image
              src="/logo-icon.png"
              alt="GreenGray Guest House Logo"
              width={40}
              height={40}
              className="w-full h-full object-contain"
              priority
            />
          </div>
          <h1 className="font-serif text-2xl font-bold tracking-tight">Staff Portal Login</h1>
          <p className="text-xs text-[#B79A68] mt-1 font-medium">GreenGray Guest House PMS</p>
          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[10px] font-semibold text-white/80">
            <ShieldCheck className="w-3 h-3 text-[#B79A68]" />
            {firebaseEnabled ? "Protected by Firebase Auth" : "Encrypted Session Auth"}
          </div>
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

          {/* Quick Demo Login Preset Buttons (strictly local development only) */}
          {showDevHelpers && (
            <div className="pt-4 border-t border-[#E2E6E2]">
              <span className="text-[11px] font-semibold text-[#52635D] block mb-2 text-center uppercase tracking-wider">
                Quick Dev Demo Logins
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setDemoRole("admin@greengray.com", "admin123")}
                  className="p-2 bg-[#EEF1EE] hover:bg-[#E2E6E2] rounded-lg text-[10px] font-bold text-[#24332F] text-center"
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => setDemoRole("manager1@greengray.com", "manager123")}
                  className="p-2 bg-[#EEF1EE] hover:bg-[#E2E6E2] rounded-lg text-[10px] font-bold text-[#24332F] text-center"
                >
                  Manager
                </button>
                <button
                  type="button"
                  onClick={() => setDemoRole("frontdesk1@greengray.com", "frontdesk123")}
                  className="p-2 bg-[#EEF1EE] hover:bg-[#E2E6E2] rounded-lg text-[10px] font-bold text-[#24332F] text-center"
                >
                  Front Desk
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
