"use client";

import React, { useState } from "react";
import { Link } from "next-view-transitions";
import { useRouter } from "next/navigation";
import { CheckCircle2, ArrowRight, Cpu, Gauge, Radar } from "lucide-react";
import { USE_CASE_PRESETS, COMPONENTS, evaluateCompatibility } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

const STEPS = [
  {
    num: "01",
    icon: Cpu,
    title: "Pick Your Parts",
    desc: "Vetted CPUs, GPUs, and cases with automatic compatibility locking.",
  },
  {
    num: "02",
    icon: Gauge,
    title: "See Real Benchmarks",
    desc: "Preview estimated FPS in top games and render times before buying.",
  },
  {
    num: "03",
    icon: Radar,
    title: "Track Your Build",
    desc: "Follow status from parts allocation to assembly and 24-hour stress testing.",
  },
];

export function ConfiguratorTeaser() {
  const router = useRouter();
  const { loadPresetById } = useStore();
  const [selectedId, setSelectedId] = useState(USE_CASE_PRESETS[0].id);

  const preset =
    USE_CASE_PRESETS.find((p) => p.id === selectedId) ?? USE_CASE_PRESETS[0];

  const resolve = (id: string) => COMPONENTS.find((c) => c.id === id)!;
  const mockSelection = {
    cpu: resolve(preset.partIds.cpu),
    motherboard: resolve(preset.partIds.motherboard),
    gpu: resolve(preset.partIds.gpu),
    ram: resolve(preset.partIds.ram),
    storage: resolve(preset.partIds.storage),
    cooling: resolve(preset.partIds.cooling),
    psu: resolve(preset.partIds.psu),
    case: resolve(preset.partIds.case),
  };

  const report = evaluateCompatibility(mockSelection);

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-24 sm:px-6 lg:px-10">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left 50%: 3-Step Vertical Timeline */}
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-cyan-400">
            HYBRID PC CONFIGURATOR
          </span>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Your Build, Your Rules. Zero Guesswork.
          </h2>

          <div className="mt-10 space-y-8 border-l border-white/10 pl-6">
            {STEPS.map((st) => {
              const Icon = st.icon;
              return (
                <div key={st.num} className="relative">
                  <span className="absolute -left-[37px] flex h-6 w-6 items-center justify-center rounded-full border border-cyan-400/50 bg-[#0B0D10] font-mono text-[10px] font-bold text-cyan-400">
                    {st.num}
                  </span>
                  <div className="flex items-center gap-2 text-lg font-semibold text-white">
                    <Icon className="h-4 w-4 text-cyan-400" />
                    {st.title}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                    {st.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                loadPresetById(preset.id);
                router.push("/configurator");
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3.5 text-sm font-semibold text-[#0B0D10] transition hover:bg-cyan-300"
            >
              Launch the PC Configurator <ArrowRight className="h-4 w-4" />
            </button>
            <Link
              href="/support"
              className="inline-flex items-center rounded-xl border border-white/10 bg-[#12161D] px-5 py-3.5 text-sm font-medium text-slate-200 transition hover:border-cyan-400/40"
            >
              Live Build Tracker
            </Link>
          </div>
        </div>

        {/* Right 50%: Interactive Configurator Mini Preview */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#12161D] p-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                LIVE COMPATIBILITY ENGINE v2.4
              </div>
              <div className="mt-0.5 text-sm font-semibold text-white">
                Instant Hardware Preview
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> ALL CLEARANCES LOCKED
            </span>
          </div>

          {/* Preset switcher tabs inside preview */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {USE_CASE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`rounded-lg border px-2.5 py-2 font-mono text-[11px] transition ${
                  p.id === selectedId
                    ? "border-cyan-400 bg-cyan-400/15 font-semibold text-cyan-300"
                    : "border-white/[0.06] bg-[#0B0D10] text-slate-400 hover:text-white"
                }`}
              >
                {p.mission.split(" ")[0]}
              </button>
            ))}
          </div>

          {/* Locked components summary */}
          <div className="mt-4 space-y-2">
            {[
              { label: "CPU", val: mockSelection.cpu.name, badge: mockSelection.cpu.socket },
              { label: "GPU", val: mockSelection.gpu.name, badge: `${mockSelection.gpu.gpuLengthMm}mm FIT` },
              { label: "RAM", val: mockSelection.ram.name, badge: "DDR5 EXPO" },
              { label: "PSU", val: mockSelection.psu.name, badge: `${report.estimatedWattage}W EST` },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#0B0D10] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <span className="font-mono text-[10px] text-cyan-400">{row.label}</span>
                  <div className="truncate text-xs font-medium text-white">
                    {row.val}
                  </div>
                </div>
                <span className="shrink-0 rounded border border-white/10 bg-[#12161D] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                  {row.badge}
                </span>
              </div>
            ))}
          </div>

          {/* Live Benchmarks Row */}
          <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-white/[0.08] bg-[#0B0D10] p-4">
            <div>
              <div className="font-mono text-[10px] text-slate-400">1440P ULTRA</div>
              <div className="mt-1 font-mono text-xl font-bold text-cyan-400">
                {report.fps1440p} FPS
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] text-slate-400">BLENDER 4.2</div>
              <div className="mt-1 font-mono text-xl font-bold text-white">
                {report.blenderSeconds}s
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] text-slate-400">THERMALS</div>
              <div className="mt-1 font-mono text-xl font-bold text-emerald-400">
                {preset.thermals.split(" ")[0]}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
