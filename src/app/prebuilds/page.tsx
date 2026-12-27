"use client";

import { useState } from "react";
import { Link } from "next-view-transitions";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { WORKSHOP_INFO } from "@/lib/workshop";
import { PREBUILDS_DATA, type PrebuildFilter } from "@/lib/prebuilds";

const FILTERS: PrebuildFilter[] = [
  "All",
  "4K Gaming",
  "Creator",
  "AI / Render",
  "Compact SFF",
];

function buildPriceInquiryHref(rigName: string): string {
  const msg = encodeURIComponent(
    `Hi GAMERZWORKSHOP, I'd like the latest pricing for the ${rigName} build.`
  );
  return `https://wa.me/${WORKSHOP_INFO.whatsappNumber}?text=${msg}`;
}

export default function PrebuildsPage() {
  const [filter, setFilter] = useState<PrebuildFilter>("All");

  const visible = PREBUILDS_DATA.filter((p) =>
    p.prebuildCategories.includes(filter)
  );

  return (
    <div className="min-h-screen bg-white pb-24 pt-28 font-sans text-[#0A0A0B] lg:pt-32">
      <div className="mx-auto w-full max-w-[1440px] px-6 md:px-10 lg:px-12">
        {/* Clean Editorial Header */}
        <header className="flex flex-col items-start justify-between gap-6 border-b border-[#0A0A0B]/12 pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="text-[13px] font-semibold text-[#DC1F3B]">
              In-stock &amp; 24-hour stress tested
            </p>
            <h1 className="mt-2 text-[clamp(2.6rem,4.6vw,4.25rem)] font-bold leading-[1.02] tracking-[-0.04em] text-[#0A0A0B]">
              Signature prebuilds.
            </h1>
            <p className="mt-3 max-w-[54ch] text-[16.5px] leading-[1.6] text-[#3F3F46]">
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
                      layoutId="prebuildsFilterActive"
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
        </header>

        {/* Full-Width Alternating Flagship Exhibition Rows */}
        <div className="divide-y divide-[#0A0A0B]/10">
          {visible.map((prebuild, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <motion.article
                key={prebuild.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 items-center gap-10 py-14 lg:grid-cols-12 lg:gap-16 lg:py-20"
              >
                {/* Giant Seamless PC Stage — No Nested Box, Full Scale */}
                <div
                  className={`lg:col-span-6 ${reverse ? "lg:order-2" : "lg:order-1"}`}
                >
                  <Link
                    href={`/prebuilds/${prebuild.slug}`}
                    prefetch={true}
                    className="group relative flex h-[380px] w-full items-center justify-center rounded-3xl bg-gradient-to-b from-[#F5F6F8] to-[#EAECEF] p-8 sm:h-[440px] lg:h-[480px]"
                  >
                    {prebuild.flagship && (
                      <span className="absolute left-5 top-5 rounded-full bg-[#DC1F3B] px-3 py-1 text-[11.5px] font-semibold text-white">
                        Flagship
                      </span>
                    )}
                    <span className="absolute right-5 top-5 font-mono text-[12px] font-medium text-[#3F3F46]">
                      {prebuild.id}
                    </span>

                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={prebuild.image}
                      alt={prebuild.name}
                      loading="lazy"
                      decoding="async"
                      style={{ viewTransitionName: `pc-hero-${prebuild.slug}` }}
                      className="h-full max-h-[90%] w-full object-contain drop-shadow-[0_30px_48px_rgba(10,10,11,0.2)] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </Link>
                </div>

                {/* Open, Uncluttered Editorial Spec Column */}
                <div
                  className={`flex flex-col justify-center lg:col-span-6 ${reverse ? "lg:order-1 lg:pr-6" : "lg:order-2 lg:pl-6"}`}
                >
                  <div className="flex items-center gap-3 text-[13px] font-medium text-[#52525B]">
                    <span>{prebuild.id}</span>
                    {prebuild.flagship && (
                      <span className="font-semibold text-[#DC1F3B]">
                        Most popular
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2.5 text-[clamp(2rem,3.4vw,3.1rem)] font-bold leading-[1.05] tracking-[-0.03em] text-[#0A0A0B]">
                    {prebuild.name}
                  </h2>

                  <p className="mt-4 max-w-[48ch] text-[16.5px] leading-[1.6] text-[#3F3F46]">
                    {prebuild.tagline}
                  </p>

                  {/* Inline Thermal / Acoustic / Power Metrics */}
                  <div className="mt-8 grid max-w-[460px] grid-cols-3 gap-6 border-y border-[#0A0A0B]/12 py-5">
                    <div>
                      <p className="text-[22px] font-bold tracking-[-0.02em] text-[#0A0A0B] tabular-nums">
                        {prebuild.acousticDba} dBA
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-[#52525B]">
                        Acoustic floor
                      </p>
                    </div>
                    <div>
                      <p className="text-[22px] font-bold tracking-[-0.02em] text-[#0A0A0B] tabular-nums">
                        {prebuild.peakTempC}°C
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-[#52525B]">
                        Peak load
                      </p>
                    </div>
                    <div>
                      <p className="text-[22px] font-bold tracking-[-0.02em] text-[#0A0A0B] tabular-nums">
                        {prebuild.powerDrawW}W
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-[#52525B]">
                        Draw envelope
                      </p>
                    </div>
                  </div>

                  {/* Key Hardware Lines */}
                  <div className="mt-6 space-y-2.5 text-[15px] text-[#0A0A0B]">
                    <p className="font-medium">
                      <span className="mr-2 text-[#52525B]">Compute</span>
                      {prebuild.cardSpecs[0]}
                    </p>
                    <p className="font-medium">
                      <span className="mr-2 text-[#52525B]">Memory</span>
                      {prebuild.cardSpecs[1]}
                    </p>
                  </div>

                  {/* Dynamic Pricing Notice & CTAs */}
                  <div className="mt-9 flex flex-wrap items-end justify-between gap-6">
                    <div>
                      <p className="text-[12.5px] font-medium text-[#52525B]">
                        Prices may vary with market rates
                      </p>
                      <a
                        href={buildPriceInquiryHref(prebuild.name)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-0.5 inline-flex items-center gap-1.5 text-[22px] font-bold leading-tight tracking-[-0.02em] text-[#0A0A0B] transition-colors hover:text-[#DC1F3B]"
                      >
                        Contact for latest price
                        <ArrowUpRight className="h-4.5 w-4.5" />
                      </a>
                    </div>

                    <div className="flex flex-wrap items-center gap-5">
                      <Link
                        href={`/prebuilds/${prebuild.slug}`}
                        prefetch={true}
                        className="inline-flex h-12 items-center justify-center rounded-full bg-[#0A0A0B] px-7 text-[14.5px] font-semibold text-white transition-transform hover:scale-[1.02]"
                      >
                        Configure build
                      </Link>
                      <Link
                        href={`/prebuilds/${prebuild.slug}#highlights`}
                        className="inline-flex items-center gap-1 border-b border-[#0A0A0B]/35 pb-0.5 text-[14px] font-semibold text-[#0A0A0B] transition-colors hover:border-[#DC1F3B] hover:text-[#DC1F3B]"
                      >
                        Benchmarks
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* At-a-Glance Comparison Ledger */}
        <section className="mt-10 border-t border-[#0A0A0B]/12 pt-16">
          <div className="flex flex-col items-start justify-between gap-4 pb-8 sm:flex-row sm:items-end">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold tracking-[-0.03em] text-[#0A0A0B]">
              Compare at a glance.
            </h2>
            <Link
              href="/configurator"
              className="inline-flex items-center gap-1.5 border-b border-[#0A0A0B]/35 pb-0.5 text-[14px] font-semibold text-[#0A0A0B] hover:border-[#DC1F3B] hover:text-[#DC1F3B]"
            >
              Start a blank custom build
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[14px]">
              <thead>
                <tr className="border-b border-[#0A0A0B]/15 text-[12.5px] font-semibold text-[#52525B]">
                  <th className="py-3.5 pr-4">System</th>
                  <th className="py-3.5 pr-4">Compute</th>
                  <th className="py-3.5 pr-4">Noise</th>
                  <th className="py-3.5 pr-4">Peak Temp</th>
                  <th className="py-3.5 pr-4">Power</th>
                  <th className="py-3.5 pr-4">Pricing</th>
                  <th className="py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0A0A0B]/10">
                {PREBUILDS_DATA.map((p) => (
                  <tr key={p.slug} className="hover:bg-[#F5F6F8]/70">
                    <td className="py-4 pr-4 font-semibold text-[#0A0A0B]">
                      {p.name}
                      {p.flagship && (
                        <span className="ml-2 rounded-full bg-[#DC1F3B]/10 px-2 py-0.5 text-[11px] font-semibold text-[#DC1F3B]">
                          Flagship
                        </span>
                      )}
                    </td>
                    <td className="py-4 pr-4 text-[#3F3F46]">
                      {p.cardSpecs[0]}
                    </td>
                    <td className="py-4 pr-4 font-mono text-[13px] text-[#0A0A0B] tabular-nums">
                      {p.acousticDba} dBA
                    </td>
                    <td className="py-4 pr-4 font-mono text-[13px] text-[#0A0A0B] tabular-nums">
                      {p.peakTempC}°C
                    </td>
                    <td className="py-4 pr-4 font-mono text-[13px] text-[#0A0A0B] tabular-nums">
                      {p.powerDrawW}W
                    </td>
                    <td className="py-4 pr-4">
                      <a
                        href={buildPriceInquiryHref(p.name)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#0A0A0B] hover:text-[#DC1F3B]"
                      >
                        Contact us
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </td>
                    <td className="py-4 text-right">
                      <Link
                        href={`/prebuilds/${p.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#0A0A0B] hover:text-[#DC1F3B]"
                      >
                        Inspect
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
