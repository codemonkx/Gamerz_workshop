"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="studio-cyclorama flex min-h-screen items-center justify-center px-4 text-[#0E0F12]">
      <div className="w-full max-w-[420px] rounded-[28px] border border-[#0E0F12]/10 bg-white p-8 shadow-[0_24px_60px_rgba(14,15,18,0.08)] sm:p-10">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0E0F12] p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/gw-logo.png"
              alt="GW"
              className="h-full w-full object-contain"
            />
          </span>
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.08em] text-[#E60000]">
              INTERNAL PORTAL
            </p>
            <h1 className="font-display text-[18px] font-extrabold tracking-tight text-[#0E0F12]">
              GAMERZWORKSHOP ADMIN
            </h1>
          </div>
        </div>

        <p className="mt-5 text-[14px] text-[#52525B]">
          Sign in to manage store inventory, customer orders, and Gaming Centre
          bookings.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block font-mono text-[10.5px] font-bold tracking-[0.06em] text-[#52525B]">
              ADMIN EMAIL
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gamerzworkshop.com"
              className="h-11 w-full rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-4 text-[13px] text-[#0E0F12] focus:border-[#0E0F12] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10.5px] font-bold tracking-[0.06em] text-[#52525B]">
              PASSWORD
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 w-full rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-4 text-[13px] text-[#0E0F12] focus:border-[#0E0F12] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-[#E60000]/8 px-3.5 py-2.5 font-mono text-[11px] font-semibold text-[#E60000]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0E0F12] text-[13px] font-semibold text-white transition-all hover:bg-[#1C1D22] disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5" />
            {loading ? "Signing In..." : "Sign In to Dashboard →"}
          </button>
        </form>
      </div>
    </div>
  );
}
