"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Gamepad2,
  Package,
  Plus,
  ShoppingBag,
} from "lucide-react";

interface OverviewStats {
  dbConnected: boolean;
  totalProducts: number;
  lowStockCount: number;
  pendingOrders: number;
  todaysBookings: number;
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<OverviewStats>({
    dbConnected: false,
    totalProducts: 0,
    lowStockCount: 0,
    pendingOrders: 0,
    todaysBookings: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setStats(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    {
      label: "TOTAL PRODUCTS",
      value: stats.totalProducts,
      sub: "Active store catalog items",
      icon: Package,
      href: "/admin/products",
      alert: false,
    },
    {
      label: "LOW / OUT OF STOCK",
      value: stats.lowStockCount,
      sub: "Items with ≤ 2 units remaining",
      icon: AlertTriangle,
      href: "/admin/products",
      alert: stats.lowStockCount > 0,
    },
    {
      label: "PENDING STORE ORDERS",
      value: stats.pendingOrders,
      sub: "Awaiting confirmation or dispatch",
      icon: ShoppingBag,
      href: "/admin/orders",
      alert: stats.pendingOrders > 0,
    },
    {
      label: "TODAY'S ARENA BOOKINGS",
      value: stats.todaysBookings,
      sub: "Scheduled & checked-in sessions",
      icon: Gamepad2,
      href: "/admin/bookings",
      alert: false,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header + Quick Actions */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
            OVERVIEW // STORE &amp; ARENA PULSE
          </p>
          <h1 className="font-display mt-1.5 text-[28px] font-extrabold tracking-tight text-[#0E0F12] sm:text-[34px]">
            WORKSHOP DASHBOARD
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/products?new=1"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0E0F12] px-5 text-[13px] font-semibold text-white transition-transform hover:scale-[1.02]"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
          <Link
            href="/admin/bookings?tab=today"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-[#0E0F12]/15 bg-white px-5 text-[13px] font-semibold text-[#0E0F12] transition-colors hover:border-[#0E0F12]"
          >
            <Calendar className="h-4 w-4" />
            View Today&apos;s Bookings
          </Link>
        </div>
      </div>

      {/* DB Status Banner */}
      {!loading && !stats.dbConnected && (
        <div className="rounded-2xl border border-[#0E0F12]/10 bg-white px-5 py-3.5 font-mono text-[11.5px] text-[#52525B]">
          <span className="font-bold text-[#E60000]">LOCAL FALLBACK MODE:</span>{" "}
          Connect PostgreSQL in <code className="font-bold">.env.local</code>{" "}
          and run <code className="font-bold">npm run db:seed</code> to enable
          live database edits.
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className="group flex flex-col justify-between rounded-2xl border border-[#0E0F12]/[0.08] bg-white p-6 transition-all hover:border-[#0E0F12]/30 hover:shadow-[0_12px_30px_rgba(14,15,18,0.06)]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
                  {c.label}
                </span>
                <Icon
                  className={`h-4 w-4 ${
                    c.alert ? "text-[#E60000]" : "text-[#0E0F12]"
                  }`}
                />
              </div>

              <p className="font-display mt-4 text-[40px] font-extrabold leading-none text-[#0E0F12]">
                {loading ? "—" : c.value}
              </p>

              <p className="mt-3 font-mono text-[11px] text-[#52525B]">
                {c.sub}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
