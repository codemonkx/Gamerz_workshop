"use client";

import { useState } from "react";
import { HardwareCard } from "@/components/HardwareCard";
import { PREBUILDS_DATA, type PrebuildFilter } from "@/lib/prebuilds";

const FILTERS: PrebuildFilter[] = [
  "All",
  "4K Gaming",
  "Creator",
  "AI / Render",
  "Compact SFF",
];

export default function PrebuildsPage() {
  const [filter, setFilter] = useState<PrebuildFilter>("All");

  const visible = PREBUILDS_DATA.filter((p) =>
    p.prebuildCategories.includes(filter)
  );

  return (
    <div className="studio-cyclorama min-h-screen pb-20 pt-28 text-[#0E0F12] lg:pt-32">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-10 px-6 md:px-10 lg:px-12">
        {/* Header Row */}
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
              READY-TO-SHIP SYSTEMS // IN-STOCK &amp; TESTED
            </p>
            <h1 className="font-display text-[32px] font-extrabold leading-[1.02] tracking-[-0.02em] text-[#0E0F12] sm:text-[42px]">
              SIGNATURE PREBUILDS
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#0E0F12]/10 bg-white/80 p-1 backdrop-blur-md sm:flex-nowrap">
            {FILTERS.map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[12px] font-medium transition-colors sm:px-4 ${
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

        {/* 2x2 Architectural Grid */}
        <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-2">
          {visible.map((prebuild) => (
            <HardwareCard
              key={prebuild.slug}
              slug={prebuild.slug}
              id={prebuild.id}
              name={prebuild.name}
              price={`$${prebuild.basePrice.toLocaleString()}`}
              badge={
                prebuild.flagship
                  ? `FLAGSHIP · ${prebuild.acousticDba} dBA`
                  : prebuild.badge
              }
              flagship={prebuild.flagship}
              image={prebuild.image}
              specs={prebuild.cardSpecs}
              variant="horizontal"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
