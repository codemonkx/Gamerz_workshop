"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "next-view-transitions";

const NAV_LINKS = [
  { href: "/prebuilds", label: "Prebuilds" },
  { href: "/store", label: "Store" },
  { href: "/gaming-centre", label: "Gaming Centre" },
  { href: "/brands", label: "Brands" },
  { href: "/support", label: "Support" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const next = window.scrollY > 24;
        setScrolled((prev) => (prev !== next ? next : prev));
        rafId = 0;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (pathname?.startsWith("/configurator") || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header
      style={{ viewTransitionName: "main-navbar" }}
      className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center px-4"
    >
      <nav
        className={`pointer-events-auto flex w-fit items-center gap-6 rounded-full border border-[#0E0F12]/[0.09] px-5 py-2.5 backdrop-blur-md transition-[background-color,box-shadow] duration-200 will-change-transform lg:gap-8 lg:px-6 ${
          scrolled
            ? "bg-white/95 shadow-[0_4px_16px_rgba(14,15,18,0.08)]"
            : "bg-white/85 shadow-[0_4px_20px_rgba(14,15,18,0.06)]"
        }`}
      >
        {/* Left — Crisp Brand Lockup */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 pr-2 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0E0F12] p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/gw-logo.png"
              alt="GW"
              className="h-full w-full object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          </span>
          <span className="whitespace-nowrap font-sans text-[13.5px] font-bold tracking-[0.08em] text-[#0E0F12] sm:text-[14px]">
            GAMERZWORKSHOP
          </span>
        </Link>

        {/* Center — Direct Links with Single Gliding Pill */}
        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = pathname?.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E0F12]/20 ${
                  isActive
                    ? "font-semibold text-[#0E0F12]"
                    : "font-medium text-[#52525B] hover:text-[#0E0F12]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="floatingNavActive"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className="absolute inset-0 rounded-full bg-[#0E0F12]/[0.06]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {isActive && (
                    <span className="h-1 w-1 rounded-full bg-[#E60000]" />
                  )}
                  {link.label}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Right — Integrated Matte-Black CTA */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/configurator"
            className="group flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-[#0E0F12] px-5 text-[13px] font-semibold text-white shadow-sm transition-all hover:bg-[#1C1D22] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E0F12]/20"
          >
            <span className="h-[5px] w-[5px] rounded-full bg-[#E60000]" />
            <span className="sm:hidden">Build</span>
            <span className="hidden sm:inline">Build Your PC</span>
            <span className="hidden transition-transform group-hover:translate-x-0.5 sm:inline">
              →
            </span>
          </Link>

          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#0E0F12] transition-colors hover:bg-[#0E0F12]/5 focus:outline-none lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="pointer-events-auto mt-2 w-full max-w-[360px] rounded-2xl border border-[#0E0F12]/10 bg-white/95 p-3 shadow-xl backdrop-blur-2xl md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const isActive = pathname?.startsWith(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-[14px] transition-colors hover:bg-[#F5F5F7] ${
                      isActive
                        ? "font-semibold text-[#0E0F12]"
                        : "font-medium text-[#52525B]"
                    }`}
                  >
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                    )}
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
