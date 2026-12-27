"use client";

import React, { useState } from "react";
import { Link } from "next-view-transitions";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Volume2,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

const WORKLOAD_PROFILES = [
  {
    id: "gaming-4k",
    label: "4K Ray-Traced Gaming",
    gpuTemp: "56.2°C",
    cpuTemp: "58.4°C",
    noise: "25.4 dBA",
    boostClock: "2,820 MHz locked",
    competitorTemp: "83.5°C (-16% throttle)",
    curvePoints: "0,88 70,74 140,68 210,65 280,64 350,64 420,63",
    competitorPoints: "0,86 70,58 140,36 210,24 280,18 350,15 420,14",
    note: "Zero thermal soak after 4 hours in Cyberpunk 2077 Overdrive 4K.",
  },
  {
    id: "blender-cycles",
    label: "Blender & Premiere Pro",
    gpuTemp: "58.9°C",
    cpuTemp: "61.0°C",
    noise: "26.8 dBA",
    boostClock: "5.55 GHz All-Core",
    competitorTemp: "92.0°C (TjMax throttle)",
    curvePoints: "0,86 70,69 140,62 210,59 280,58 350,58 420,57",
    competitorPoints: "0,84 70,45 140,22 210,13 280,10 350,10 420,10",
    note: "Linear export timing across 8K ProRes batch encodes with fixed fan hysteresis.",
  },
  {
    id: "ai-tensor",
    label: "Dual-GPU LoRA / LLM",
    gpuTemp: "61.4°C",
    cpuTemp: "55.2°C",
    noise: "28.9 dBA",
    boostClock: "Zero ECC / WHEA faults",
    competitorTemp: "89.4°C (Power-limit drop)",
    curvePoints: "0,84 70,66 140,58 210,55 280,54 350,54 420,54",
    competitorPoints: "0,82 70,41 140,20 210,12 280,9 350,8 420,8",
    note: "Sustained 24-hour FP8/BF16 load without VRM thermal rollback.",
  },
];

const BURN_IN_STEPS = [
  {
    hour: "HR 00",
    title: "BIOS Microcode, XMP / EXPO & Fan Curves",
    detail:
      "Latest stable board firmware loaded, Infinity Fabric / memory sub-timings verified, and multi-sensor PWM curves written to onboard MCU.",
  },
  {
    hour: "HR 04",
    title: "Prime95 Small FFT + Core Cycling",
    detail:
      "Per-core voltage/frequency stability validated against transient single-thread to all-core load swings.",
  },
  {
    hour: "HR 12",
    title: "FurMark 4K + OCCT VRAM Stress Scrub",
    detail:
      "Full frame-buffer memory scrub and 12V-2x6 thermal camera inspection checking cable connector temperatures.",
  },
  {
    hour: "HR 20",
    title: "Hemi-Anechoic Acoustic Signature Check",
    detail:
      "Measured at 50cm in damped room to confirm idle <= 21 dBA and zero coil whine / pump resonance.",
  },
  {
    hour: "HR 24",
    title: "Clean OS Image & Instapak Cavity Sealing",
    detail:
      "Printed bench certificate packed with your rig, GPU retention locked in dual-chamber molded foam.",
  },
];

export default function BenchmarksPage() {
  const { setConsultOpen } = useStore();
  const [profileId, setProfileId] = useState(WORKLOAD_PROFILES[0].id);

  const profile =
    WORKLOAD_PROFILES.find((p) => p.id === profileId) ?? WORKLOAD_PROFILES[0];

  return (
    <div className="min-h-screen bg-[#0B0D10] pb-24 pt-12 text-[#F8FAFC]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="max-w-3xl border-b border-white/[0.08] pb-8">
          <span className="font-mono text-xs uppercase tracking-widest text-cyan-400">
            OUR PROCESS & THERMAL LAB
          </span>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Every Claim Backed by 24 Hours on the Bench.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            Most system integrators power a PC once for POST and box it. We soak
            every GamerzWorkshop build for a full 24-hour thermal cycle before a
            technician signs off on shipping.
          </p>
        </div>

        {/* Interactive Thermal Telemetry Lab */}
        <section className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-white/[0.08] bg-[#12161D] p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                  SUSTAINED LOAD CURVE
                </span>
                <h2 className="mt-1 font-display text-2xl font-semibold text-white">
                  Thermal Headroom vs OEM Prebuilts
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {WORKLOAD_PROFILES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setProfileId(item.id)}
                    className={`rounded-lg px-3 py-1.5 font-mono text-xs transition ${
                      profileId === item.id
                        ? "bg-cyan-400 font-semibold text-[#0B0D10]"
                        : "border border-white/10 bg-[#181E28] text-slate-300 hover:border-cyan-400/40"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Telemetry Chart */}
            <div className="mt-6 rounded-xl border border-white/[0.06] bg-[#0B0D10] p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                <span className="flex items-center gap-2 text-cyan-300">
                  <span className="inline-block h-2 w-4 rounded-full bg-cyan-400" />
                  GamerzWorkshop Build ({profile.gpuTemp})
                </span>
                <span className="flex items-center gap-2 text-rose-400">
                  <span className="inline-block h-2 w-4 rounded-full bg-rose-400" />
                  Generic Prebuilt ({profile.competitorTemp})
                </span>
              </div>

              <svg
                viewBox="0 0 420 110"
                className="h-44 w-full"
                role="img"
                aria-label="Thermal comparison chart over 24-hour soak"
              >
                <defs>
                  <linearGradient id="gwBenchFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <line
                  x1="0"
                  y1="30"
                  x2="420"
                  y2="30"
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="4 4"
                />
                <line
                  x1="0"
                  y1="65"
                  x2="420"
                  y2="65"
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="4 4"
                />
                <polyline
                  fill="none"
                  stroke="#FB7185"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  points={profile.competitorPoints}
                />
                <polygon
                  fill="url(#gwBenchFill)"
                  points={`${profile.curvePoints} 420,108 0,108`}
                />
                <polyline
                  fill="none"
                  stroke="#22D3EE"
                  strokeWidth="3"
                  points={profile.curvePoints}
                />
              </svg>

              <p className="mt-3 font-mono text-xs text-slate-400">
                {profile.note}
              </p>
            </div>
          </div>

          {/* Right 5 Cols: Live Telemetry Readout Tiles */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-5">
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#12161D] p-5">
              <Thermometer className="h-5 w-5 text-cyan-400" />
              <div className="mt-6">
                <div className="font-mono text-[11px] uppercase text-slate-400">
                  GPU Soak Temp
                </div>
                <div className="mt-1 font-mono text-3xl font-bold text-cyan-300">
                  {profile.gpuTemp}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#12161D] p-5">
              <Activity className="h-5 w-5 text-cyan-400" />
              <div className="mt-6">
                <div className="font-mono text-[11px] uppercase text-slate-400">
                  CPU Tdie Load
                </div>
                <div className="mt-1 font-mono text-3xl font-bold text-white">
                  {profile.cpuTemp}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#12161D] p-5">
              <Volume2 className="h-5 w-5 text-emerald-400" />
              <div className="mt-6">
                <div className="font-mono text-[11px] uppercase text-slate-400">
                  Acoustics @ 50cm
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-white">
                  {profile.noise}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#12161D] p-5">
              <Sparkles className="h-5 w-5 text-emerald-400" />
              <div className="mt-6">
                <div className="font-mono text-[11px] uppercase text-slate-400">
                  Sustained Boost
                </div>
                <div className="mt-1 font-mono text-base font-bold text-emerald-300">
                  {profile.boostClock}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 24h Stress Test Protocol Steps */}
        <section className="mt-12 rounded-2xl border border-white/[0.08] bg-[#12161D] p-6 sm:p-8">
          <span className="font-mono text-xs uppercase tracking-widest text-cyan-400">
            STANDARD QA CHECKLIST
          </span>
          <h2 className="mt-1 font-display text-2xl font-semibold text-white">
            Inside Our 24-Hour Burn-In Pipeline
          </h2>

          <div className="mt-8 grid gap-5 md:grid-cols-5">
            {BURN_IN_STEPS.map((step) => (
              <div
                key={step.hour}
                className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B0D10] p-4"
              >
                <div>
                  <span className="inline-block rounded-md border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-cyan-300">
                    {step.hour}
                  </span>
                  <h3 className="mt-3 font-display text-base font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {step.detail}
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1 font-mono text-[10px] text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Logged per Serial
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Shipping & Clean OS Proof */}
        <section className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.08] bg-[#12161D] p-6 sm:p-8">
            <div className="flex items-center gap-2.5 text-cyan-400">
              <PackageCheck className="h-5 w-5" />
              <span className="font-mono text-xs uppercase tracking-widest">
                TRANSIT PROTECTION
              </span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-semibold text-white">
              Instapak Foam Cavity & PCIe Support
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Flagship 3-slot GPUs weigh up to 2.5 kg. Before closing the glass,
              expanding mold-to-shape Instapak foam suspends the GPU shroud,
              reservoir, and memory banks inside the case, plus outer double-wall
              corrugated suspension corners.
            </p>
            <ul className="mt-4 space-y-2 font-mono text-xs text-slate-300">
              <li>• 0.0% GPU PCB flex rate across 14,000+ shipments</li>
              <li>• 100% insured door-to-door replacement coverage</li>
              <li>• Zero tools needed—unzip foam bag and power on</li>
            </ul>
          </div>

          <div
            id="warranty"
            className="scroll-mt-24 rounded-2xl border border-cyan-400/25 bg-gradient-to-br from-[#12161D] to-[#111D2B] p-6 sm:p-8"
          >
            <div className="flex items-center gap-2.5 text-cyan-400">
              <ShieldCheck className="h-5 w-5" />
              <span className="font-mono text-xs uppercase tracking-widest">
                3-YEAR DIRECT COVERAGE
              </span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-semibold text-white">
              3-Year Parts & Labor Warranty
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Zero offshore call trees. Reach the actual technician who wired,
              tuned, and burned in your machine—with advance cross-shipped part
              replacements and two-way insured courier labels included.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/configurator"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-xs font-semibold text-[#0B0D10] transition hover:bg-cyan-300"
              >
                Start Your Custom Build
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setConsultOpen(true)}
                className="inline-flex items-center rounded-xl border border-white/15 bg-[#12161D] px-5 py-3 text-xs font-medium text-white transition hover:border-cyan-400/50"
              >
                Talk to a Builder
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
