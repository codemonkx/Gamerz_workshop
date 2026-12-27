"use client";

import { useState } from "react";
import { Link } from "next-view-transitions";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { PREBUILDS_DATA, type PrebuildFilter } from "@/lib/prebuilds";

const FILTERS: PrebuildFilter[] = [
  "All",
  "4K Gaming",
  "Creator",
  "AI / Render",
  "Compact SFF",
];

const PREBUILD_INR_PRICES: Record<string, number> = {
  "gw-01-studio": 295000,
  "gw-02-apex": 415000,
  "gw-03-monolith": 760000,
  "gw-04-compact": 245000,
};

function formatINR(slug: string, fallbackUsd: number): string {
  const inr =
    PREBUILD_INR_PRICES[slug] ?? Math.round((fallbackUsd * 85) / 1000) * 1000;
  return `₹${inr.toLocaleString("en-IN")}`;
}

export default function PrebuildsPage() {
  const [filter, setFilter] = useState<PrebuildFilter>("All");

  const visible = PREBUILDS_DATA.filter((p) =>
    p.prebuildCategories.includes(filter)
  );

  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-20 pt-28 font-sans text-[#0A0A0B] lg:pt-32">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-6 md:px-10 lg:px-12">
        {/* Clean Editorial Header Row */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-[#0A0A0B]/10 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-[13px] font-semibold text-[#DC1F3B]">
              In-stock &amp; 24-hour stress tested
            </p>
            <h1 className="mt-2 text-[clamp(2.2rem,3.8vw,3.4rem)] font-bold leading-[1.05] tracking-[-0.035em] text-[#0A0A0B]">
              Signature prebuilds.
            </h1>
            <p className="mt-2.5 max-w-[54ch] text-[15.5px] leading-[1.55] text-[#3F3F46]">
              Four proven studio architectures, built to order in Gaya with full
              GST billing, 3-year warranty, and insured pan-India delivery.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#F1F3F5] p-1 sm:flex-nowrap">
            {FILTERS.map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`relative cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
                    active
                      ? "text-white"
                      : "text-[#3F3F46] hover:text-[#0A0A0B]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="prebuildsFilterPill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-full bg-[#0A0A0B]"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean 2-Column Studio Showcase Grid */}
        <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-2">
          {visible.map((prebuild) => (
            <Link
              key={prebuild.slug}
              href={`/prebuilds/${prebuild.slug}`}
              prefetch={true}
              className="group flex flex-col overflow-hidden rounded-3xl bg-[#F5F6F8] p-5 transition-colors duration-300 hover:bg-[#ECEFF2] sm:flex-row sm:items-stretch sm:gap-7 sm:p-6"
            >
              {/* Seamless Floating PC Pedestal */}
              <div className="relative flex h-[280px] shrink-0 items-center justify-center rounded-2xl bg-white p-6 sm:h-auto sm:min-h-[300px] sm:w-[250px] lg:w-[270px]">
                {prebuild.flagship && (
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-[#DC1F3B] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Flagship
                  </span>
                )}
                <span className="absolute right-3.5 top-3.5 font-mono text-[11.5px] font-medium text-[#3F3F46]">
                  {prebuild.acousticDba} dBA
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={prebuild.image}
                  alt={prebuild.name}
                  loading="lazy"
                  decoding="async"
                  style={{ viewTransitionName: `pc-hero-${prebuild.slug}` }}
                  className="h-full max-h-[236px] w-full object-contain drop-shadow-[0_20px_28px_rgba(10,10,11,0.16)] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>

              {/* Clean Editorial Details */}
              <div className="mt-5 flex flex-1 flex-col justify-between sm:mt-0 sm:py-1">
                <div>
                  <p className="font-mono text-[11.5px] font-semibold text-[#52525B]">
                    {prebuild.id}
                  </p>
                  <h2 className="mt-1.5 text-[24px] font-bold leading-[1.15] tracking-[-0.025em] text-[#0A0A0B] transition-colors group-hover:text-[#DC1F3B]">
                    {prebuild.name}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-[14px] leading-[1.55] text-[#3F3F46]">
                    {prebuild.tagline}
                  </p>

                  <dl className="mt-5 divide-y divide-[#0A0A0B]/10 border-y border-[#0A0A0B]/10 text-[13px]">
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-[#52525B]">Compute</dt>
                      <dd className="text-right font-semibold text-[#0A0A0B]">
                        {prebuild.cardSpecs[0]}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-[#52525B]">Memory</dt>
                      <dd className="text-right font-semibold text-[#0A0A0B]">
                        {prebuild.cardSpecs[1]}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-[#52525B]">Peak load</dt>
                      <dd className="text-right font-semibold text-[#0A0A0B] tabular-nums">
                        {prebuild.peakTempC}°C · {prebuild.powerDrawW}W
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[11.5px] font-medium text-[#52525B]">
                      Starting at, incl. GST
                    </p>
                    <p className="text-[26px] font-bold leading-tight tracking-[-0.025em] text-[#0A0A0B] tabular-nums">
                      {formatINR(prebuild.slug, prebuild.basePrice)}
                    </p>
                  </div>

                  <span className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#0A0A0B] px-4 text-[13px] font-semibold text-white transition-transform group-hover:scale-[1.03]">
                    Configure
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Clean Bottom Custom Build Strip */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#0A0A0B]/10 pt-8">
          <p className="text-[15px] text-[#3F3F46]">
            Need a specific GPU, custom liquid loop, or rackmount build?
          </p>
          <Link
            href="/configurator"
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#0A0A0B]/20 bg-white px-6 text-[13.5px] font-semibold text-[#0A0A0B] transition-colors hover:border-[#0A0A0B]"
          >
            Build from scratch
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
