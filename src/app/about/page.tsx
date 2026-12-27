"use client";

import { Link } from "next-view-transitions";
import { useState } from "react";
import { WORKSHOP_INFO } from "@/lib/workshop";

type ArchiveCategory =
  | "All Builds"
  | "4K Gaming"
  | "Workstation"
  | "Compact SFF"
  | "Custom Loop";

const ARCHIVE_BUILDS: Array<{
  serial: string;
  name: string;
  spec: string;
  image: string;
  cover?: boolean;
  categories: ArchiveCategory[];
}> = [
  {
    serial: "#GW-0942",
    name: "APEX 5090 STEALTH",
    spec: "RTX 5090 · 9950X3D · 24 dBA",
    image: "/images/pc-apex.png",
    categories: ["All Builds", "4K Gaming"],
  },
  {
    serial: "#GW-0938",
    name: "STUDIO SILENCE SFF",
    spec: "RTX 5070 Ti · 9800X3D · 23 dBA",
    image: "/images/pc-sff.png",
    categories: ["All Builds", "Compact SFF"],
  },
  {
    serial: "#GW-0921",
    name: "MONOLITH DUAL-GPU",
    spec: "Dual 5090 · 7970X · 28 dBA",
    image: "/images/pc-monolith.png",
    categories: ["All Builds", "Workstation"],
  },
  {
    serial: "#GW-0914",
    name: "CARBON 4K PRO",
    spec: "RTX 5080 · 9950X · 22 dBA",
    image: "/images/pc-studio.png",
    categories: ["All Builds", "4K Gaming", "Workstation"],
  },
  {
    serial: "#GW-0905",
    name: "AERO LIQUID 360",
    spec: "RTX 5090 · 360 AIO · 24 dBA",
    image: "/images/pc-exploded.png",
    categories: ["All Builds", "Custom Loop"],
  },
  {
    serial: "#GW-0899",
    name: "CREATOR RENDER X",
    spec: "RTX 5090 · 128GB ECC · 25 dBA",
    image: "/images/gallery-gpu.jpg",
    cover: true,
    categories: ["All Builds", "Workstation", "Custom Loop"],
  },
];

const REVIEWS = [
  {
    quote:
      '"Ariez guided me through every single component for my custom build with honest pricing and zero upselling. Hand-assembled cleanly and delivered ready to run."',
    author: "Aman Kumar",
    meta: "Custom Gaming & Editing Rig · Google Review",
  },
  {
    quote:
      '"Flawless cable management and super cool, whisper-quiet thermals even during long 4K & Ultra gaming sessions. Easily the best PC studio in Gaya."',
    author: "Rohit Sharma",
    meta: "Ultra Gaming Build · Google Review",
  },
  {
    quote:
      '"Brought in my system for GPU and thermal diagnostics—same-day turnaround, transparent component check, and running cooler than ever."',
    author: "Saurabh Verma",
    meta: "Same-Day GPU Diagnostics & Service · Google Review",
  },
];

const FILTERS: ArchiveCategory[] = [
  "All Builds",
  "4K Gaming",
  "Workstation",
  "Compact SFF",
  "Custom Loop",
];

export default function AboutPage() {
  const [filter, setFilter] = useState<ArchiveCategory>("All Builds");

  const visibleArchive = ARCHIVE_BUILDS.filter((b) =>
    b.categories.includes(filter)
  );

  return (
    <div className="studio-cyclorama min-h-screen pb-20 pt-28 text-[#0E0F12] lg:pt-32">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-20 px-6 md:px-10 lg:px-12">
        {/* Zone 1: About the Workshop */}
        <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-6">
            <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
              ABOUT // THE WORKSHOP
            </p>
            <h1 className="font-display text-[32px] font-extrabold leading-[1.04] tracking-[-0.02em] text-[#0E0F12] sm:text-[42px]">
              CRAFTED BY HAND.
              <br />
              BUILT FOR ZERO
              <br />
              COMPROMISE.
            </h1>
            <p className="text-[15px] leading-[1.6] text-[#52525B]">
              GAMERZWORKSHOP started with one obsession: building custom
              machines that look like industrial architecture and run dead-silent
              under full load. Every system is hand-wired, thermally tuned, and
              24-hour stress-tested by our lead engineers before it ever leaves
              the bench.
            </p>

            <div className="mt-2 flex flex-wrap items-start justify-between gap-6 border-t border-[#0E0F12]/10 pt-5">
              <div>
                <p className="font-display text-[26px] font-extrabold text-[#0E0F12]">
                  500+
                </p>
                <p className="font-mono text-[11px] text-[#52525B]">
                  Custom Builds Delivered
                </p>
              </div>
              <div>
                <p className="font-display whitespace-nowrap text-[26px] font-extrabold text-[#0E0F12]">
                  4.9 ★
                </p>
                <p className="font-mono text-[11px] text-[#52525B]">
                  Google Maps Rating
                </p>
              </div>
              <div>
                <p className="font-display text-[26px] font-extrabold text-[#0E0F12]">
                  24H
                </p>
                <p className="font-mono text-[11px] text-[#52525B]">
                  Stress-Test Protocol
                </p>
              </div>
            </div>
          </div>

          <div className="relative h-[360px] overflow-hidden rounded-2xl border border-[#0E0F12]/10 bg-[#E5E7EB] shadow-[0_16px_40px_rgba(14,15,18,0.06)] sm:h-[420px] lg:col-span-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/workshop-bench.png"
              alt="GAMERZWORKSHOP Assembly Bench"
              className="h-full w-full object-cover"
            />
            <div className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-lg bg-white/90 px-3.5 py-2 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
              <span className="font-mono text-[11px] font-bold text-[#0E0F12]">
                BENCH 01 // HAND-ASSEMBLED IN-HOUSE
              </span>
            </div>
          </div>
        </section>

        {/* Zone 2: Completed Builds Archive */}
        <section className="flex flex-col gap-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="flex flex-col gap-2">
              <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
                BUILD ARCHIVE // SERIALIZED SYSTEMS
              </p>
              <h2 className="font-display text-[28px] font-extrabold tracking-[-0.02em] text-[#0E0F12] sm:text-[32px]">
                OUR COMPLETED BUILDS
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#0E0F12]/10 bg-white/80 p-1 backdrop-blur-md sm:flex-nowrap">
              {FILTERS.map((tab) => {
                const active = filter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[12px] font-medium transition-colors ${
                      active
                        ? "bg-[#0E0F12] text-white"
                        : "text-[#52525B] hover:text-[#0E0F12]"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleArchive.map((item) => (
              <article
                key={item.serial}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#0E0F12]/[0.08] bg-white p-4"
              >
                <div className="relative h-[180px] overflow-hidden rounded-xl bg-[#F8F9FA]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className={`h-full w-full ${
                      item.cover ? "object-cover" : "object-contain p-3"
                    }`}
                  />
                  <span className="absolute left-2.5 top-2.5 rounded bg-white/90 px-2 py-0.5 font-mono text-[10px] font-bold text-[#0E0F12]">
                    {item.serial}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 px-1">
                  <div>
                    <h3 className="font-display text-[15px] font-bold text-[#0E0F12]">
                      {item.name}
                    </h3>
                    <p className="font-mono text-[11px] text-[#52525B]">
                      {item.spec}
                    </p>
                  </div>
                  <Link
                    href="/configurator"
                    className="shrink-0 text-[11px] font-semibold text-[#0E0F12] hover:opacity-70"
                  >
                    View Spec →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Zone 3: Verified Google Maps Reviews */}
        <section className="flex flex-col gap-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-2">
              <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
                VERIFIED CLIENT FEEDBACK // GOOGLE MAPS
              </p>
              <h2 className="font-display text-[26px] font-extrabold tracking-[-0.02em] text-[#0E0F12] sm:text-[32px]">
                TRUSTED BY BUILDERS &amp; CREATORS
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#0E0F12]/10 bg-white px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="font-display text-[26px] font-extrabold text-[#0E0F12]">
                  4.9
                </span>
                <div>
                  <p className="text-[13px] font-bold text-[#E60000]">★★★★★</p>
                  <p className="font-mono text-[10px] text-[#52525B]">
                    {WORKSHOP_INFO.ratingSummary}
                  </p>
                </div>
              </div>
              <a
                href={WORKSHOP_INFO.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-[#0E0F12] px-4 py-2 text-[12px] font-semibold text-white transition-transform hover:scale-[1.02]"
              >
                Open Directions ↗
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {REVIEWS.map((rev) => (
              <article
                key={rev.author}
                className="flex min-h-[240px] flex-col justify-between rounded-2xl border border-[#0E0F12]/[0.08] bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-bold text-[#E60000]">
                    ★★★★★
                  </span>
                  <span className="rounded bg-[#F4F4F5] px-2 py-1 font-mono text-[10px] font-semibold text-[#52525B]">
                    GOOGLE VERIFIED
                  </span>
                </div>
                <p className="my-4 text-[14px] leading-[1.55] text-[#0E0F12]">
                  {rev.quote}
                </p>
                <div>
                  <p className="text-[13px] font-bold text-[#0E0F12]">
                    {rev.author}
                  </p>
                  <p className="font-mono text-[11px] text-[#52525B]">
                    {rev.meta}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Visit the Workshop Card + Interactive Map */}
          <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#0E0F12]/10 bg-white lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-6 p-7 lg:col-span-5 lg:p-9">
              <div>
                <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
                  VISIT THE WORKSHOP // GAYA, BIHAR
                </p>
                <h3 className="font-display mt-2 text-[24px] font-extrabold tracking-[-0.02em] text-[#0E0F12]">
                  {WORKSHOP_INFO.name} STUDIO
                </h3>
                <p className="mt-3 text-[14px] leading-relaxed text-[#52525B]">
                  {WORKSHOP_INFO.address}
                </p>
              </div>

              <div className="space-y-3 border-t border-[#0E0F12]/10 pt-5 font-mono text-[12px]">
                <div>
                  <span className="block text-[10px] font-bold text-[#52525B]">
                    OPENING HOURS
                  </span>
                  <span className="font-medium text-[#0E0F12]">
                    {WORKSHOP_INFO.hours}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-[#52525B]">
                    PHONE &amp; WHATSAPP
                  </span>
                  <a
                    href={WORKSHOP_INFO.phoneHref}
                    className="font-bold text-[#0E0F12] underline decoration-[#E60000]/40 underline-offset-4 hover:decoration-[#E60000]"
                  >
                    {WORKSHOP_INFO.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={WORKSHOP_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full bg-[#0E0F12] px-5 py-2.5 text-[12px] font-semibold text-white transition-transform hover:scale-[1.02]"
                >
                  Open Directions ↗
                </a>
                <a
                  href={`https://wa.me/${WORKSHOP_INFO.whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-[#0E0F12]/20 px-5 py-2.5 text-[12px] font-semibold text-[#0E0F12] transition-colors hover:border-[#0E0F12]"
                >
                  WhatsApp Workshop
                </a>
              </div>
            </div>

            <div className="min-h-[300px] border-t border-[#0E0F12]/10 bg-[#F2F4F7] lg:col-span-7 lg:min-h-[360px] lg:border-l lg:border-t-0">
              <iframe
                title="GAMERZWORKSHOP Location Map"
                src={WORKSHOP_INFO.googleMapsEmbedUrl}
                className="h-full min-h-[300px] w-full border-0 lg:min-h-[360px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Bottom Matte-Black CTA Strip */}
          <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#0E0F12] px-7 py-7 text-white lg:flex-row lg:items-center lg:px-9">
            <h3 className="font-display text-[18px] font-extrabold tracking-[-0.01em] text-white sm:text-[20px]">
              WANT TO VISIT THE WORKSHOP OR START YOUR BUILD?
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={WORKSHOP_INFO.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/30 px-5 py-3 text-[13px] font-semibold text-white transition-colors hover:border-white"
              >
                Open Directions ↗
              </a>
              <Link
                href="/configurator"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[13px] font-bold text-[#0E0F12] transition-transform hover:scale-[1.02]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                Start Your Build →
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
