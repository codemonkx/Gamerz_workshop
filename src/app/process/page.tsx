"use client";

import { Link } from "next-view-transitions";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface StageData {
  num: string;
  shortNum: string;
  title: string;
  desc: string;
  checklist: [string, string, string];
  metrics: [
    { label: string; value: string },
    { label: string; value: string },
    { label: string; value: string },
  ];
  diagramCaption: string;
}

const STAGES: StageData[] = [
  {
    num: "01 // PRECISION ASSEMBLY",
    shortNum: "01",
    title: "PRECISION ASSEMBLY",
    desc: "Single lead technician, torque-calibrated mounts, millimeter-trimmed custom braided cable routing, and laminar airflow verification.",
    checklist: [
      "TORQUE-CALIBRATED STANDOFFS & MOUNT",
      "MILLIMETER-TRIMMED BRAIDED LEADS",
      "LAMINAR INTAKE-TO-EXHAUST MAPPING",
    ],
    metrics: [
      { label: "TORQUE SPEC", value: "0.6 N·m" },
      { label: "BUILDER", value: "1 LEAD TECH" },
      { label: "CABLE CLEARANCE", value: "100% CLEAN" },
    ],
    diagramCaption: "CHASSIS AIRFLOW & ROUTING SCHEMATIC",
  },
  {
    num: "02 // THERMAL REPASTE & BIOS",
    shortNum: "02",
    title: "THERMAL REPASTE & BIOS",
    desc: "High-conductivity thermal interface, EXPO/XMP memory validation, per-core undervolting, and custom silent PWM fan curves.",
    checklist: [
      "PHASE-CHANGE THERMAL INTERFACE",
      "EXPO / XMP TIMING VALIDATION",
      "CUSTOM SILENT PWM FAN CURVES",
    ],
    metrics: [
      { label: "TIM COMPOUND", value: "PTM7950" },
      { label: "MEMORY PROFILE", value: "EXPO PASS" },
      { label: "FAN FLOOR", value: "650 RPM" },
    ],
    diagramCaption: "CUSTOM PWM FAN & THERMAL CURVE",
  },
  {
    num: "03 // 24H OCCT BURN-IN",
    shortNum: "03",
    title: "24H OCCT BURN-IN",
    desc: "Full sustained GPU + CPU combined load with zero-throttle telemetry logging and voltage stability verification.",
    checklist: [
      "24H COMBINED CPU + GPU SOAK",
      "RAIL VOLTAGE & RIPPLE AUDIT",
      "SIGNED ZERO-THROTTLE TELEMETRY",
    ],
    metrics: [
      { label: "SOAK DURATION", value: "24 HOURS" },
      { label: "OCCT ERRORS", value: "0 ERRORS" },
      { label: "CLOCK STABILITY", value: "100% BOOST" },
    ],
    diagramCaption: "24H CONTINUOUS LOAD FLATLINE",
  },
  {
    num: "04 // CRATE & INSURED TRANSIT",
    shortNum: "04",
    title: "CRATE & INSURED TRANSIT",
    desc: "Expanding anti-static internal Instapak foam cradling the GPU/cooler inside a shock-monitored transit crate.",
    checklist: [
      "ANTI-STATIC INSTAPAK GPU CRADLE",
      "SHOCK-MONITORED COMPOSITE CRATE",
      "100% FULL-VALUE TRANSIT COVER",
    ],
    metrics: [
      { label: "FOAM DENSITY", value: "ANTI-STATIC" },
      { label: "SHOCK SENSOR", value: "ARMED" },
      { label: "INSURANCE", value: "100% VALUE" },
    ],
    diagramCaption: "INTERNAL INSTAPAK CRATE TELEMETRY",
  },
];

type LoadProfile = "idle" | "gaming" | "render";

const LAB_PROFILES: Record<
  LoadProfile,
  {
    label: string;
    gwDba: number;
    preDba: number;
    deltaLabel: string;
    gwTemp: number;
    preTemp: number;
    tempNote: string;
  }
> = {
  idle: {
    label: "Idle",
    gwDba: 18,
    preDba: 32,
    deltaLabel: "-14 dBA · NEAR INAUDIBLE",
    gwTemp: 34,
    preTemp: 48,
    tempNote: "Zero-RPM fan stop active with 14°C lower idle core baseline.",
  },
  gaming: {
    label: "4K Gaming",
    gwDba: 22,
    preDba: 40,
    deltaLabel: "-18 dBA · 3.5× QUIETER",
    gwTemp: 56,
    preTemp: 78,
    tempNote: "Sustained max GPU boost clocks with 22°C thermal headroom.",
  },
  render: {
    label: "Full Render Load",
    gwDba: 24,
    preDba: 44,
    deltaLabel: "-20 dBA · 4× QUIETER",
    gwTemp: 61,
    preTemp: 86,
    tempNote: "Zero thermal throttling across continuous 24-hour workloads.",
  },
};

function StageDiagram({ stageIndex }: { stageIndex: number }) {
  if (stageIndex === 0) {
    return (
      <svg viewBox="0 0 360 110" className="h-[104px] w-full">
        <rect
          x="10"
          y="10"
          width="340"
          height="90"
          rx="10"
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeDasharray="4 4"
        />
        <path
          d="M 35 78 L 110 78 L 145 45 L 250 45 L 325 45"
          fill="none"
          stroke="#E60000"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M 35 55 L 325 55"
          fill="none"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <circle cx="110" cy="78" r="4" fill="#E60000" />
        <circle cx="250" cy="45" r="4" fill="#FFFFFF" />
      </svg>
    );
  }
  if (stageIndex === 1) {
    return (
      <svg viewBox="0 0 360 110" className="h-[104px] w-full">
        <line
          x1="10"
          y1="85"
          x2="350"
          y2="85"
          stroke="rgba(255,255,255,0.12)"
        />
        <line
          x1="10"
          y1="45"
          x2="350"
          y2="45"
          stroke="rgba(255,255,255,0.08)"
          strokeDasharray="3 3"
        />
        <path
          d="M 20 82 C 95 80, 150 72, 200 54 C 250 36, 300 28, 340 24"
          fill="none"
          stroke="#E60000"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="200" cy="54" r="4" fill="#FFFFFF" />
        <circle cx="340" cy="24" r="4" fill="#E60000" />
      </svg>
    );
  }
  if (stageIndex === 2) {
    return (
      <svg viewBox="0 0 360 110" className="h-[104px] w-full">
        <line
          x1="10"
          y1="30"
          x2="350"
          y2="30"
          stroke="rgba(255,255,255,0.08)"
          strokeDasharray="3 3"
        />
        <line
          x1="10"
          y1="75"
          x2="350"
          y2="75"
          stroke="rgba(255,255,255,0.08)"
          strokeDasharray="3 3"
        />
        <path
          d="M 10 85 C 40 62, 68 50, 110 48 L 230 47 L 350 48"
          fill="none"
          stroke="#E60000"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 360 110" className="h-[104px] w-full">
      <rect
        x="80"
        y="14"
        width="200"
        height="82"
        rx="12"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.5"
      />
      <rect
        x="115"
        y="28"
        width="130"
        height="54"
        rx="8"
        fill="rgba(230,0,0,0.12)"
        stroke="#E60000"
        strokeWidth="2"
      />
      <line
        x1="80"
        y1="55"
        x2="115"
        y2="55"
        stroke="rgba(255,255,255,0.35)"
        strokeDasharray="2 2"
      />
      <line
        x1="245"
        y1="55"
        x2="280"
        y2="55"
        stroke="rgba(255,255,255,0.35)"
        strokeDasharray="2 2"
      />
    </svg>
  );
}

export default function ProcessPage() {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [loadProfile, setLoadProfile] = useState<LoadProfile>("render");

  const activeStage = STAGES[activeStageIdx];
  const lab = LAB_PROFILES[loadProfile];

  return (
    <div className="min-h-screen bg-white text-[#0E0F12]">
      {/* 1. EDITORIAL HERO & TELEMETRY STRIP */}
      <section className="bg-gradient-to-b from-[#F2F4F7] via-[#FFFFFF] to-[#FFFFFF] pb-16 pt-32">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
            THE WORKSHOP // ENGINEERING PROTOCOL
          </p>
          <h1 className="font-display mt-3 max-w-4xl text-[48px] font-extrabold leading-[0.95] tracking-tight text-[#0E0F12] sm:text-[56px] lg:text-[64px]">
            HOW EVERY MACHINE IS BUILT.
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-[#52525B]">
            Every rig is hand-built end-to-end by a single lead technician in
            Gaya—never rushed down an assembly line. From torque-calibrated
            mounts to a 24-hour thermal soak, nothing ships until it passes.
          </p>

          {/* 4-Column Protocol Strip */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[#0E0F12]/10 py-6 lg:grid-cols-4">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
                BUILD TIME
              </p>
              <p className="mt-1.5 text-[15px] font-semibold text-[#0E0F12]">
                6–8 Hours / Rig
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
                STRESS PROTOCOL
              </p>
              <p className="mt-1.5 text-[15px] font-semibold text-[#0E0F12]">
                24h OCCT Burn-In
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
                QC INSPECTION
              </p>
              <p className="mt-1.5 text-[15px] font-semibold text-[#0E0F12]">
                32-Point Sign-Off
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
                TRANSIT SAFETY
              </p>
              <p className="mt-1.5 text-[15px] font-semibold text-[#0E0F12]">
                Instapak Foam Crate
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE STICKY 4-STAGE PROTOCOL */}
      <section className="py-20">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_1.15fr] xl:gap-16">
            {/* Left Column — Sticky Live Workshop Monitor */}
            <div className="self-start lg:sticky lg:top-28">
              <div className="relative flex min-h-[460px] flex-col justify-between overflow-hidden rounded-[28px] bg-[#0E0F12] p-8 text-white lg:p-10">
                {/* Giant Faint Watermark */}
                <span
                  aria-hidden="true"
                  className="font-display pointer-events-none absolute -bottom-8 -right-4 select-none text-[180px] font-extrabold leading-none text-white/[0.04]"
                >
                  {activeStage.shortNum}
                </span>

                {/* Top Status Bar */}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.06em] text-white">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E60000]" />
                    ACTIVE STAGE // {activeStage.shortNum} OF 04
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] text-[#A1A1AA]">
                    GAYA LAB
                  </span>
                </div>

                {/* Dynamic Stage Readout */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStage.shortNum}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 my-8 flex flex-col gap-6"
                  >
                    <div>
                      <h2 className="font-display text-[26px] font-extrabold tracking-[-0.02em] text-white sm:text-[30px]">
                        {activeStage.title}
                      </h2>
                      <p className="mt-2 text-[14px] leading-relaxed text-[#A1A1AA]">
                        {activeStage.desc}
                      </p>
                    </div>

                    {/* 3-Metric Telemetry Grid */}
                    <div className="grid grid-cols-3 gap-4 border-y border-white/10 py-4 font-mono">
                      {activeStage.metrics.map((m) => (
                        <div key={m.label}>
                          <p className="text-[10px] text-[#A1A1AA]">
                            {m.label}
                          </p>
                          <p className="mt-1 text-[13px] font-bold text-white">
                            {m.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Architectural SVG Visual */}
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="mb-2 font-mono text-[10px] text-[#A1A1AA]">
                        {activeStage.diagramCaption}
                      </p>
                      <StageDiagram stageIndex={activeStageIdx} />
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-[#A1A1AA]">
                  <span>CLICK ANY STAGE TO INSPECT</span>
                  <span className="text-white">QC PROTOCOL VERIFIED</span>
                </div>
              </div>
            </div>

            {/* Right Column — 4 Detailed Stage Cards */}
            <div className="space-y-6">
              {STAGES.map((stage, idx) => {
                const isActive = idx === activeStageIdx;
                return (
                  <button
                    key={stage.num}
                    type="button"
                    onClick={() => setActiveStageIdx(idx)}
                    className={`w-full cursor-pointer rounded-2xl bg-white p-7 text-left transition-all ${
                      isActive
                        ? "border-2 border-[#0E0F12] shadow-[0_16px_40px_rgba(14,15,18,0.06)]"
                        : "border border-[#0E0F12]/10 hover:border-[#0E0F12]/35"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`font-mono text-[11px] font-bold tracking-[0.06em] ${
                          isActive ? "text-[#E60000]" : "text-[#52525B]"
                        }`}
                      >
                        {stage.num}
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isActive ? "bg-[#E60000]" : "bg-[#0E0F12]/20"
                        }`}
                      />
                    </div>

                    <h3 className="font-display mt-3 text-[22px] font-extrabold tracking-[-0.02em] text-[#0E0F12]">
                      {stage.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#52525B]">
                      {stage.desc}
                    </p>

                    <div className="mt-5 grid grid-cols-1 gap-2 border-t border-[#0E0F12]/8 pt-4 font-mono text-[11px] text-[#0E0F12] sm:grid-cols-3">
                      {stage.checklist.map((item) => (
                        <span key={item} className="flex items-center gap-1.5">
                          <span className="h-1 w-1 shrink-0 rounded-full bg-[#E60000]" />
                          {item}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE ACOUSTIC & THERMAL LAB */}
      <section className="bg-[#F5F5F7] py-20">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
                LAB COMPARISON // ACOUSTICS &amp; THERMALS
              </p>
              <h2 className="font-display mt-2 text-[32px] font-extrabold tracking-[-0.02em] text-[#0E0F12] sm:text-[40px]">
                ENGINEERED FOR SILENT HEADROOM.
              </h2>
            </div>

            <div className="flex items-center gap-1 rounded-full border border-[#0E0F12]/10 bg-white p-1 shadow-sm">
              {(["idle", "gaming", "render"] as const).map((key) => {
                const active = loadProfile === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setLoadProfile(key)}
                    className={`relative cursor-pointer rounded-full px-4 py-2 text-[12px] font-medium transition-colors ${
                      active
                        ? "text-white"
                        : "text-[#52525B] hover:text-[#0E0F12]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="labLoadPill"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[#0E0F12]"
                      />
                    )}
                    <span className="relative z-10">
                      {LAB_PROFILES[key].label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Left Card: Acoustic Chamber */}
            <div className="flex flex-col justify-between gap-6 rounded-[24px] border border-[#0E0F12]/8 bg-white p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#52525B]">
                  ACOUSTIC CHAMBER // DBA (1M)
                </span>
                <span className="font-mono text-[11px] font-bold text-[#E60000]">
                  {lab.deltaLabel}
                </span>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-[125px_1fr_92px] items-center gap-4">
                  <span className="font-mono text-[12px] font-bold text-[#0E0F12]">
                    GW STANDARD
                  </span>
                  <div className="h-3 overflow-hidden rounded-full bg-[#F2F4F7]">
                    <motion.div
                      initial={false}
                      animate={{ width: `${Math.round((lab.gwDba / 44) * 100)}%` }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-[#E60000]"
                    />
                  </div>
                  <span className="font-display whitespace-nowrap text-right text-[18px] font-extrabold text-[#0E0F12]">
                    {lab.gwDba} dBA
                  </span>
                </div>

                <div className="grid grid-cols-[125px_1fr_92px] items-center gap-4">
                  <span className="font-mono text-[12px] text-[#52525B]">
                    TYPICAL PREBUILT
                  </span>
                  <div className="h-3 overflow-hidden rounded-full bg-[#F2F4F7]">
                    <motion.div
                      initial={false}
                      animate={{
                        width: `${Math.round((lab.preDba / 44) * 100)}%`,
                      }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-[#A1A1AA]"
                    />
                  </div>
                  <span className="font-display whitespace-nowrap text-right text-[18px] font-extrabold text-[#52525B]">
                    {lab.preDba} dBA
                  </span>
                </div>
              </div>
            </div>

            {/* Right Card: Thermal Headroom */}
            <div className="flex flex-col justify-between gap-6 rounded-[24px] border border-[#0E0F12]/8 bg-white p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#52525B]">
                  THERMAL HEADROOM // PEAK °C
                </span>
                <span className="font-mono text-[11px] font-bold text-[#0E0F12]">
                  {lab.preTemp - lab.gwTemp}°C COOLER UNDER {lab.label.toUpperCase()}
                </span>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-[130px_1fr_72px] items-center gap-4">
                  <span className="font-mono text-[12px] font-bold text-[#0E0F12]">
                    GW GPU / CPU
                  </span>
                  <div className="h-3 overflow-hidden rounded-full bg-[#F2F4F7]">
                    <motion.div
                      initial={false}
                      animate={{
                        width: `${Math.round((lab.gwTemp / 90) * 100)}%`,
                      }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-[#0E0F12]"
                    />
                  </div>
                  <span className="font-display text-right text-[20px] font-extrabold text-[#0E0F12]">
                    {lab.gwTemp}°C
                  </span>
                </div>

                <div className="grid grid-cols-[130px_1fr_72px] items-center gap-4">
                  <span className="font-mono text-[12px] text-[#52525B]">
                    TYPICAL PREBUILT
                  </span>
                  <div className="h-3 overflow-hidden rounded-full bg-[#F2F4F7]">
                    <motion.div
                      initial={false}
                      animate={{
                        width: `${Math.round((lab.preTemp / 90) * 100)}%`,
                      }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-[#A1A1AA]"
                    />
                  </div>
                  <span className="font-display text-right text-[20px] font-extrabold text-[#52525B]">
                    {lab.preTemp}°C
                  </span>
                </div>
              </div>

              <p className="font-mono text-[11px] text-[#52525B]">
                {lab.tempNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. THE SIGNED BUILD DOSSIER & BOTTOM CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-10 rounded-[28px] border border-[#0E0F12]/10 bg-white p-8 lg:grid-cols-[1.2fr_1fr] lg:p-12">
            {/* Left */}
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
                IN THE CRATE // SERIALIZED PROOF
              </p>
              <h2 className="font-display mt-2 text-[30px] font-extrabold leading-[1.05] tracking-[-0.02em] text-[#0E0F12] sm:text-[38px]">
                EVERY RIG SHIPS WITH ITS OWN SIGNED DOSSIER.
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#52525B]">
                Every customer receives their printed 24-hour OCCT telemetry
                report, calibrated BIOS profile backup, and 3-year direct
                workshop warranty card inside the crate.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/prebuilds"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0E0F12] px-7 py-3.5 text-[13px] font-semibold text-white transition-transform hover:scale-[1.02]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                  Explore Prebuilds →
                </Link>
                <Link
                  href="/configurator"
                  className="inline-flex items-center rounded-full border border-[#0E0F12]/20 px-6 py-3.5 text-[13px] font-semibold text-[#0E0F12] transition-colors hover:border-[#0E0F12]"
                >
                  Build Your Custom PC
                </Link>
              </div>
            </div>

            {/* Right: Minimalist Printed-Card Mockup */}
            <div className="relative rounded-2xl border border-[#0E0F12]/10 bg-[#F5F5F7] p-6 font-mono text-[11px] space-y-3">
              <div className="flex items-center justify-between border-b border-[#0E0F12]/10 pb-3">
                <span className="font-bold text-[#0E0F12]">
                  GAMERZWORKSHOP // QC DOSSIER
                </span>
                <span className="rounded border-2 border-[#E60000] px-2.5 py-0.5 text-[10px] font-extrabold tracking-[0.12em] text-[#E60000]">
                  CERTIFIED
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#52525B]">SERIAL</span>
                <span className="font-bold text-[#0E0F12]">GW-2026-0412</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#52525B]">OCCT 24H</span>
                <span className="font-bold text-[#0E0F12]">
                  PASS [0 ERRORS]
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#52525B]">PEAK NOISE</span>
                <span className="font-bold text-[#0E0F12]">24 dBA</span>
              </div>
              <div className="flex justify-between gap-4 border-t border-[#0E0F12]/10 pt-3">
                <span className="text-[#52525B]">INSPECTED BY</span>
                <span className="font-bold text-[#0E0F12]">
                  LEAD TECH // GAYA LAB
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
