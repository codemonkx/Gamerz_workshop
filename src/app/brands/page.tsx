"use client";

import { Link } from "next-view-transitions";
import { Award, FileText, ShieldCheck, Truck } from "lucide-react";
import type { PartnerBrand } from "@/lib/storeCatalog";
import { WORKSHOP_INFO } from "@/lib/workshop";

const FEATURED_BRANDS: Array<{
  brand: PartnerBrand;
  series: string;
  tagline: string;
  desc: string;
  dark?: boolean;
}> = [
  {
    brand: "NVIDIA",
    series: "GEFORCE RTX 50 SERIES",
    tagline: "Blackwell Architecture · DLSS 4 Ray Reconstruction",
    desc: "Flagship Founders & custom AIB GPUs stress-tested for zero-throttle 4K & AI compute.",
    dark: true,
  },
  {
    brand: "AMD",
    series: "RYZEN 9000X3D & THREADRIPPER",
    tagline: "3D V-Cache Gaming & Workstation Leadership",
    desc: "Official Ryzen 9 9950X3D and Threadripper processors backed by 3-year India warranty.",
  },
  {
    brand: "Intel",
    series: "CORE ULTRA SERIES 2",
    tagline: "Hybrid Performance & Creator Throughput",
    desc: "High-efficiency multi-core silicon tuned with clean power delivery and silent thermals.",
  },
  {
    brand: "ASUS",
    series: "ROG ASTRAL & PROART",
    tagline: "Flagship Motherboards, GPUs & 240Hz OLEDs",
    desc: "Authorized ROG and ProArt hardware with serialized GST invoices and direct RMA support.",
  },
  {
    brand: "MSI",
    series: "MEG & QD-OLED MONITORS",
    tagline: "Precision VRMs & 360Hz Esports Displays",
    desc: "Carbon motherboards, Suprim graphics cards, and QD-OLED panels calibrated out of the box.",
  },
  {
    brand: "Corsair",
    series: "DOMINATOR TITANIUM & RMX SHIFT",
    tagline: "High-Frequency DDR5, PSUs & Magnetic Keyboards",
    desc: "80+ Platinum/Gold ATX 3.1 power supplies and EXPO-validated low-latency memory kits.",
  },
  {
    brand: "NZXT",
    series: "KRAKEN ELITE & H-SERIES",
    tagline: "Minimalist Matte-Black Enclosures & AIO Loops",
    desc: "Clean architectural cases and whisper-quiet liquid coolers engineered for laminar airflow.",
  },
];

const ADDITIONAL_PARTNERS = [
  { name: "Logitech G", category: "Pro Wireless Peripherals" },
  { name: "Razer", category: "Esports Mice & Keyboards" },
  { name: "Cooler Master", category: "Thermal & SFX Power" },
  { name: "Kingston", category: "FURY DDR5 & NVMe" },
  { name: "Western Digital", category: "WD_BLACK Gen5 Storage" },
  { name: "Gigabyte", category: "AORUS & Aero Hardware" },
  { name: "G.Skill", category: "Trident Z5 EXPO Kits" },
  { name: "Seasonic", category: "PRIME Titanium PSUs" },
  { name: "Noctua", category: "Reference Acoustic Fans" },
  { name: "Lian Li", category: "CNC Aluminum Chassis" },
  { name: "Samsung", category: "990 PRO & Odyssey OLED" },
  { name: "BenQ ZOWIE", category: "360Hz+ Tournament Displays" },
];

const TRUST_BADGES = [
  {
    icon: ShieldCheck,
    title: "100% Genuine Products",
    sub: "Factory-sealed authorized stock",
  },
  {
    icon: Award,
    title: "Official Brand Warranty",
    sub: "Direct Indian service coverage",
  },
  {
    icon: FileText,
    title: "GST Billing Available",
    sub: "B2B & creator tax invoices",
  },
  {
    icon: Truck,
    title: "PAN India Insured Shipping",
    sub: "Instapak foam-crate protection",
  },
];

export default function BrandsPage() {
  return (
    <div className="min-h-screen bg-white text-[#0E0F12]">
      {/* 1. PAGE HEADER */}
      <section className="bg-gradient-to-b from-[#F2F4F7] via-[#FFFFFF] to-[#F5F5F7] pb-14 pt-28 lg:pt-32">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
            AUTHORIZED PARTNERS // GENUINE HARDWARE
          </p>
          <h1 className="font-display mt-3 max-w-4xl text-[44px] font-extrabold leading-[0.96] tracking-tight text-[#0E0F12] sm:text-[56px] lg:text-[64px]">
            OFFICIAL BRAND PARTNERS. ZERO GREY MARKET.
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-[#52525B]">
            Every processor, graphics card, motherboard, and monitor sold or
            installed by GAMERZWORKSHOP is sourced through authorized Indian
            distributors—backed by full brand warranties, GST billing, and
            insured PAN India delivery.
          </p>
        </div>
      </section>

      {/* 2. FEATURED BRAND BANNERS */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
                01 // FEATURED HARDWARE PARTNERS
              </p>
              <h2 className="font-display mt-2 text-[30px] font-extrabold tracking-[-0.02em] text-[#0E0F12] sm:text-[38px]">
                SHOP BY AUTHORIZED BRAND.
              </h2>
            </div>
            <Link
              href="/store"
              className="font-mono text-[12px] font-bold text-[#0E0F12] hover:text-[#E60000]"
            >
              Browse Full Store →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {FEATURED_BRANDS.map((item) => (
              <article
                key={item.brand}
                className={`flex flex-col justify-between rounded-[24px] p-8 transition-all ${
                  item.dark
                    ? "bg-[#0E0F12] text-white lg:col-span-2"
                    : "border border-[#0E0F12]/10 bg-[#F8F9FA] text-[#0E0F12] hover:border-[#0E0F12]/30 hover:bg-white"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span
                      className={`font-mono text-[10.5px] font-bold tracking-[0.08em] ${
                        item.dark ? "text-[#E60000]" : "text-[#E60000]"
                      }`}
                    >
                      {item.series}
                    </span>
                    <h3 className="font-display mt-2 text-[34px] font-extrabold tracking-tight sm:text-[42px]">
                      {item.brand}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold ${
                      item.dark
                        ? "border border-white/15 bg-white/5 text-white"
                        : "border border-[#0E0F12]/10 bg-white text-[#0E0F12]"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                    AUTHORIZED PARTNER
                  </span>
                </div>

                <div className="mt-6 flex flex-col justify-between gap-6 border-t border-current/10 pt-5 sm:flex-row sm:items-end">
                  <div className="max-w-xl">
                    <p className="text-[15px] font-semibold">{item.tagline}</p>
                    <p
                      className={`mt-1.5 text-[13.5px] leading-relaxed ${
                        item.dark ? "text-[#A1A1AA]" : "text-[#52525B]"
                      }`}
                    >
                      {item.desc}
                    </p>
                  </div>

                  <Link
                    href={`/store?brand=${encodeURIComponent(item.brand)}`}
                    className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-6 text-[13px] font-semibold transition-transform hover:scale-[1.02] ${
                      item.dark
                        ? "bg-white text-[#0E0F12]"
                        : "bg-[#0E0F12] text-white"
                    }`}
                  >
                    Shop {item.brand} →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ALL PARTNER LOGOS GRID */}
      <section className="bg-[#F5F5F7] py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="mb-10">
            <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
              02 // ECOSYSTEM &amp; PERIPHERAL PARTNERS
            </p>
            <h2 className="font-display mt-2 text-[30px] font-extrabold tracking-[-0.02em] text-[#0E0F12] sm:text-[38px]">
              FULL COMPONENT &amp; PERIPHERAL ROSTER.
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {ADDITIONAL_PARTNERS.map((partner) => (
              <div
                key={partner.name}
                className="group rounded-2xl border border-[#0E0F12]/[0.08] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0E0F12]/30 hover:shadow-[0_12px_30px_rgba(14,15,18,0.06)]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-[19px] font-extrabold tracking-tight text-[#0E0F12]">
                    {partner.name}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0E0F12]/20 transition-colors group-hover:bg-[#E60000]" />
                </div>
                <p className="mt-2 font-mono text-[11px] text-[#52525B]">
                  {partner.category}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. TRUST STRIP */}
      <section className="py-14">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-4 rounded-[24px] border border-[#0E0F12]/10 bg-white p-6 sm:grid-cols-2 lg:grid-cols-4 lg:p-8">
            {TRUST_BADGES.map((badge) => {
              const Icon = badge.icon;
              return (
                <div key={badge.title} className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F5F7] text-[#0E0F12]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[14px] font-bold text-[#0E0F12]">
                      {badge.title}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#52525B]">
                      {badge.sub}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. MATTE-BLACK ARCHITECTURAL FOOTER */}
      <footer className="bg-[#0E0F12] py-14 text-white lg:py-16">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-10 px-6 md:px-10 lg:px-12">
          <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
            <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/gw-logo.png"
                  alt="GW"
                  className="h-7 w-7 object-contain"
                />
                <span className="text-[16px] font-bold tracking-[-0.02em] text-white">
                  {WORKSHOP_INFO.name}
                </span>
              </div>
              <p className="max-w-[260px] text-[13px] leading-[1.55] text-[#A1A1AA]">
                Authorized custom PC studio, hardware store, and 360Hz gaming
                arena in Gaya, Bihar.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#A1A1AA]">
                EXPLORE
              </h3>
              <Link
                href="/prebuilds"
                className="text-[13px] text-[#D4D4D8] hover:text-white"
              >
                Prebuilds
              </Link>
              <Link
                href="/store"
                className="text-[13px] text-[#D4D4D8] hover:text-white"
              >
                Hardware Store
              </Link>
              <Link
                href="/gaming-centre"
                className="text-[13px] text-[#D4D4D8] hover:text-white"
              >
                Gaming Centre
              </Link>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#A1A1AA]">
                WORKSHOP
              </h3>
              <Link
                href="/brands"
                className="text-[13px] text-[#D4D4D8] hover:text-white"
              >
                Partner Brands
              </Link>
              <Link
                href="/process"
                className="text-[13px] text-[#D4D4D8] hover:text-white"
              >
                24h Stress Testing
              </Link>
              <Link
                href="/support"
                className="text-[13px] text-[#D4D4D8] hover:text-white"
              >
                Support &amp; Warranty
              </Link>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#A1A1AA]">
                VISIT &amp; CONTACT
              </h3>
              <p className="text-[13px] leading-[1.55] text-[#D4D4D8]">
                {WORKSHOP_INFO.address}
              </p>
              <a
                href={WORKSHOP_INFO.phoneHref}
                className="font-mono text-[13px] font-semibold text-white hover:text-[#E60000]"
              >
                {WORKSHOP_INFO.phoneDisplay}
              </a>
              <p className="font-mono text-[11px] text-[#A1A1AA]">
                {WORKSHOP_INFO.hours}
              </p>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6">
            <p className="font-mono text-[11px] text-[#A1A1AA]">
              © 2026 {WORKSHOP_INFO.name}. ALL RIGHTS RESERVED.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
