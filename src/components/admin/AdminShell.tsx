"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  Gamepad2,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  X,
} from "lucide-react";

const ADMIN_TABS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package, exact: false },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, exact: false },
  {
    href: "/admin/bookings",
    label: "Gaming Centre",
    icon: Gamepad2,
    exact: false,
  },
];

export function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        {/* Brand Header — Single-line unclipped wordmark */}
        <Link
          href="/admin"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 border-b border-[#0E0F12]/[0.08] pb-5 focus:outline-none"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0E0F12] p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/gw-logo.png"
              alt="GW"
              className="h-full w-full object-contain"
            />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[9.5px] font-bold tracking-[0.08em] text-[#E60000]">
              STORE MANAGER
            </p>
            <p className="whitespace-nowrap font-sans text-[13px] font-extrabold tracking-tight text-[#0E0F12]">
              GAMERZWORKSHOP
            </p>
          </div>
        </Link>

        {/* Navigation Tabs with Gliding Framer Motion Pill */}
        <nav className="mt-6 flex flex-col gap-1">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.exact
              ? pathname === tab.href
              : pathname?.startsWith(tab.href);

            return (
              <Link
                key={tab.href}
                href={tab.href}
                onClick={() => setMobileOpen(false)}
                className={`relative flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13px] transition-colors ${
                  active
                    ? "font-semibold text-white"
                    : "font-medium text-[#52525B] hover:bg-[#F5F5F7] hover:text-[#0E0F12]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="adminNavActive"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-[#0E0F12] shadow-sm"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </span>
                {active && (
                  <span className="relative z-10 h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Minimal Bottom User Card + Logout */}
      <div className="rounded-2xl border border-[#0E0F12]/[0.08] bg-[#F8F9FA] p-3.5">
        <p className="truncate font-mono text-[10.5px] font-medium text-[#52525B]">
          {adminEmail}
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-2.5 flex w-full cursor-pointer items-center justify-between rounded-xl bg-white px-3 py-2 text-[12px] font-semibold text-[#0E0F12] ring-1 ring-[#0E0F12]/10 transition-colors hover:ring-[#0E0F12]/30"
        >
          <span>Sign Out</span>
          <LogOut className="h-3.5 w-3.5 text-[#52525B]" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F5F7] text-[#0E0F12]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#0E0F12]/[0.08] bg-white lg:sticky lg:top-0 lg:block lg:h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#0E0F12]/10 bg-white/95 px-5 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0E0F12] p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/gw-logo.png"
                alt="GW"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="font-sans text-[13px] font-extrabold tracking-tight">
              GAMERZWORKSHOP
            </span>
          </div>

          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0E0F12]/10 bg-white"
          >
            <Menu className="h-4 w-4" />
          </button>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10">{children}</main>
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#0E0F12]/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative h-full w-64 bg-white shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-5 rounded-full p-1 text-[#52525B]"
            >
              <X className="h-4 w-4" />
            </button>
            {renderSidebarContent()}
          </div>
        </div>
      )}
    </div>
  );
}
