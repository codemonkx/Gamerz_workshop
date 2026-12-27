"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "next-view-transitions";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Fan,
  Gauge,
  MessageCircle,
  ShieldCheck,
  Volume2,
  Zap,
} from "lucide-react";
import { WORKSHOP_INFO } from "@/lib/workshop";
import { PREBUILDS_DATA } from "@/lib/prebuilds";
import { HardwareCard } from "@/components/HardwareCard";

type FilterCategory = "All Builds" | "4K Gaming" | "Creator" | "AI / Render";
type WorkloadId = "gaming" | "render" | "idle";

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

const CHAPTERS = [
  { id: "hero", num: "01", label: "Studio" },
  { id: "lineup", num: "02", label: "Systems" },
  { id: "architecture", num: "03", label: "Teardown" },
  { id: "builds", num: "04", label: "Catalog" },
  { id: "telemetry", num: "05", label: "Lab" },
] as const;

const HERO_PINS = [
  {
    id: "gpu",
    shortLabel: "RTX 5090",
    label: "RTX 5090 GPU Core",
    detail: "Vertical cold-air intake path · 62°C sustained load",
    metric: "62°C MAX",
    x: 67,
    y: 58,
  },
  {
    id: "cooling",
    shortLabel: "360mm AIO",
    label: "360mm Liquid Loop",
    detail: "Push-pull static pressure fans · whisper-quiet pump",
    metric: "24 dBA",
    x: 76,
    y: 25,
  },
  {
    id: "chassis",
    shortLabel: "CNC Frame",
    label: "Anodized Aluminum Frame",
    detail: "Precision-machined shell · hand-combed paracord leads",
    metric: "6061-T6",
    x: 88,
    y: 44,
  },
] as const;

const TEARDOWN_ZONES = [
  {
    num: "01",
    title: "Chassis & Airflow",
    shortLabel: "CNC Aluminum Mesh",
    desc: "Precision-machined enclosure engineered for laminar front-to-back intake with zero turbulent dead zones.",
    specs: ["Anodized 6061 Aluminum", "Laminar Flow Path"],
    metric: "380 CFM",
    pinX: 83,
    pinY: 32,
  },
  {
    num: "02",
    title: "GPU Thermal Path",
    shortLabel: "Triple-Fan Cold Intake",
    desc: "Direct bottom-to-top cold air feed supplies the triple-fan GPU directly, holding peak clocks under 62°C.",
    specs: ["RTX 5090 Ready", "62°C Peak Load"],
    metric: "62°C MAX",
    pinX: 43,
    pinY: 64,
  },
  {
    num: "03",
    title: "Liquid Cooling",
    shortLabel: "360mm Top Radiator",
    desc: "Custom-tuned static pressure fans and a silent matte-black pump block sustain full boost under 24 dBA.",
    specs: ["24 dBA Acoustic Floor", "360mm Radiator"],
    metric: "24 dBA",
    pinX: 73,
    pinY: 16,
  },
  {
    num: "04",
    title: "Cable Routing",
    shortLabel: "Paracord Sleeved Leads",
    desc: "Hand-combed paracord cables cut to exact millimeter lengths for clean geometry and unobstructed exhaust.",
    specs: ["Hand-Combed Harness", "Zero GPU Sag"],
    metric: "±0.5 MM",
    pinX: 56,
    pinY: 42,
  },
] as const;

const FILTER_TABS: FilterCategory[] = [
  "All Builds",
  "4K Gaming",
  "Creator",
  "AI / Render",
];

const WORKLOAD_PROFILES: Record<
  WorkloadId,
  {
    label: string;
    gpuTemp: string;
    cpuTemp: string;
    noise: string;
    note: string;
    gpuPath: string;
    gpuArea: string;
    cpuPath: string;
    status: string;
    statusTone: "red" | "emerald";
  }
> = {
  gaming: {
    label: "4K Gaming",
    gpuTemp: "61°C",
    cpuTemp: "56°C",
    noise: "23.8 dBA",
    note: "Sustained Cyberpunk 2077 4K Path-Tracing soak · 24h continuous",
    gpuPath:
      "M 46 84 L 96 68 L 146 64 L 196 66 L 246 62 L 296 64 L 346 62 L 396 65 L 446 63 L 496 62 L 546 64 L 592 62",
    gpuArea:
      "M 46 84 L 96 68 L 146 64 L 196 66 L 246 62 L 296 64 L 346 62 L 396 65 L 446 63 L 496 62 L 546 64 L 592 62 L 592 150 L 46 150 Z",
    cpuPath:
      "M 46 102 L 96 86 L 146 82 L 196 84 L 246 80 L 296 82 L 346 80 L 396 82 L 446 83 L 496 80 L 546 82 L 592 80",
    status: "PASS · 0 ERRORS",
    statusTone: "emerald",
  },
  render: {
    label: "AI Render",
    gpuTemp: "67°C",
    cpuTemp: "63°C",
    noise: "26.4 dBA",
    note: "Dual-load Blender Cycles + local LLM inference · 24h continuous",
    gpuPath:
      "M 46 68 L 96 50 L 146 46 L 196 48 L 246 44 L 296 46 L 346 42 L 396 45 L 446 43 L 496 44 L 546 42 L 592 43",
    gpuArea:
      "M 46 68 L 96 50 L 146 46 L 196 48 L 246 44 L 296 46 L 346 42 L 396 45 L 446 43 L 496 44 L 546 42 L 592 43 L 592 150 L 46 150 Z",
    cpuPath:
      "M 46 86 L 96 68 L 146 64 L 196 66 L 246 62 L 296 64 L 346 61 L 396 63 L 446 61 L 496 62 L 546 61 L 592 62",
    status: "PASS · ZERO THROTTLE",
    statusTone: "emerald",
  },
  idle: {
    label: "Idle / Studio",
    gpuTemp: "34°C",
    cpuTemp: "31°C",
    noise: "18.2 dBA",
    note: "Zero-RPM acoustic stop engaged for mastering & edit suites",
    gpuPath:
      "M 46 128 L 96 126 L 146 127 L 196 126 L 246 125 L 296 126 L 346 125 L 396 126 L 446 125 L 496 126 L 546 125 L 592 125",
    gpuArea:
      "M 46 128 L 96 126 L 146 127 L 196 126 L 246 125 L 296 126 L 346 125 L 396 126 L 446 125 L 496 126 L 546 125 L 592 125 L 592 150 L 46 150 Z",
    cpuPath:
      "M 46 138 L 96 136 L 146 137 L 196 136 L 246 135 L 296 136 L 346 135 L 396 136 L 446 135 L 496 136 L 546 135 L 592 135",
    status: "SILENT · ZERO-RPM",
    statusTone: "red",
  },
};

function StudioImage({
  src,
  alt,
  className,
  loading,
}: {
  src: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl border border-dashed border-current/20 font-mono text-xs ${className ?? ""}`}
      >
        {alt}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function HomePage() {
  const [activePinId, setActivePinId] = useState<string>("gpu");
  const [activeRigIdx, setActiveRigIdx] = useState<number>(1);
  const [activeZoneIdx, setActiveZoneIdx] = useState<number>(0);
  const [activeFilter, setActiveFilter] = useState<FilterCategory>("All Builds");
  const [activeWorkload, setActiveWorkload] = useState<WorkloadId>("gaming");
  const [activeChapter, setActiveChapter] = useState<string>("hero");
  const [mounted, setMounted] = useState(false);

  const rawReducedMotion = useReducedMotion();
  const prefersReducedMotion = mounted && Boolean(rawReducedMotion);

  useEffect(() => {
    setMounted(true);
  }, []);

  const heroRef = useRef<HTMLElement>(null);
  const lineupRef = useRef<HTMLElement>(null);
  const teardownRef = useRef<HTMLElement>(null);

  const { scrollYProgress: pageScroll } = useScroll();
  const smoothPageScroll = useSpring(pageScroll, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroBgScale = useTransform(heroScroll, [0, 1], [1, 1.08]);
  const heroBgY = useTransform(heroScroll, [0, 1], [0, 72]);
  const heroContentY = useTransform(heroScroll, [0, 1], [0, -36]);

  const { scrollYProgress: lineupScroll } = useScroll({
    target: lineupRef,
    offset: ["start end", "end start"],
  });
  const lineupStageY = useTransform(lineupScroll, [0, 0.5, 1], [48, 0, -40]);
  const lineupStageScale = useTransform(
    lineupScroll,
    [0, 0.5, 1],
    [0.94, 1.02, 0.96]
  );

  const { scrollYProgress: teardownScroll } = useScroll({
    target: teardownRef,
    offset: ["start end", "end start"],
  });
  const teardownY = useTransform(teardownScroll, [0, 0.5, 1], [36, 0, -28]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    CHAPTERS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            setActiveChapter(id);
          }
        },
        { rootMargin: "-38% 0px -48% 0px", threshold: 0 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const activePin =
    HERO_PINS.find((p) => p.id === activePinId) ?? HERO_PINS[0];
  const activeRig = PREBUILDS_DATA[activeRigIdx] ?? PREBUILDS_DATA[0];
  const activeZone = TEARDOWN_ZONES[activeZoneIdx] ?? TEARDOWN_ZONES[0];
  const visibleBuilds = PREBUILDS_DATA.filter((b) =>
    b.homeCategories.includes(activeFilter)
  );
  const currentWorkload = WORKLOAD_PROFILES[activeWorkload];

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-white font-sans text-[#09090B]">
      {/* Global Precision Scroll Progress Line */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothPageScroll }}
          className="fixed left-0 right-0 top-0 z-[60] h-[2px] origin-left bg-[#E11D48]"
        />
      )}

      {/* Persistent High-Contrast Bottom Chapter Dock (Never Collides with PC or Edges) */}
      <nav
        aria-label="Homepage chapters"
        className="fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-[#09090B]/92 p-1.5 text-white shadow-[0_18px_40px_rgba(9,9,11,0.34)] backdrop-blur-xl md:flex"
      >
        {CHAPTERS.map((ch) => {
          const isActive = activeChapter === ch.id;
          return (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className={`relative flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-[12px] font-semibold transition-colors ${
                isActive ? "text-white" : "text-[#D4D4D8] hover:text-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="chapterDockPill"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-white/15 ring-1 ring-white/20"
                />
              )}
              <span
                className={`relative z-10 font-mono text-[11px] font-bold tabular-nums ${
                  isActive ? "text-[#E11D48]" : "text-[#A1A1AA]"
                }`}
              >
                {ch.num}
              </span>
              <span className="relative z-10">{ch.label}</span>
            </a>
          );
        })}
      </nav>

      {/* =====================================================================
          CHAPTER 01 — STUDIO HERO (Unobstructed Panoramic PC + Docked Inspector)
         ===================================================================== */}
      <section
        ref={heroRef}
        id="hero"
        className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#ECEEF1] pb-20 pt-28 lg:pb-24 lg:pt-32"
      >
        {/* Full-Bleed Studio Photograph with Weighted Parallax */}
        <motion.div
          aria-hidden="true"
          style={
            prefersReducedMotion
              ? undefined
              : { scale: heroBgScale, y: heroBgY }
          }
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          <StudioImage
            src="/images/hero-studio-panorama.jpg"
            alt="GAMERZWORKSHOP custom matte-black and brushed-aluminum PC tower"
            loading="eager"
            className="h-full w-full object-cover object-right lg:object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F4F5F7] via-[#F4F5F7]/75 to-transparent lg:from-[#F2F3F5]/95 lg:via-[#F2F3F5]/45 lg:to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-white/85 via-white/30 to-transparent" />
        </motion.div>

        {/* Minimal Pulsing Hardware Target Pins on the PC (Zero Cards Covering the Glass!) */}
        <div className="pointer-events-none absolute inset-0 z-20 hidden lg:block">
          {HERO_PINS.map((pin) => {
            const active = activePinId === pin.id;
            return (
              <button
                key={pin.id}
                type="button"
                aria-label={`Inspect ${pin.label}`}
                aria-pressed={active}
                onClick={() => setActivePinId(pin.id)}
                onMouseEnter={() => setActivePinId(pin.id)}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                className="pointer-events-auto group absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D48]"
              >
                <span
                  className={`absolute inset-0 rounded-full transition-transform duration-300 ${
                    active
                      ? "scale-100 bg-[#E11D48]/30 ring-1 ring-[#E11D48]/60"
                      : "scale-75 bg-white/50 group-hover:scale-100"
                  }`}
                />
                <span
                  className={`relative h-3.5 w-3.5 rounded-full border-2 border-white shadow-md transition-colors ${
                    active ? "bg-[#E11D48]" : "bg-[#09090B]"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Main Hero Content Grid */}
        <motion.div
          style={prefersReducedMotion ? undefined : { y: heroContentY }}
          className="relative z-10 mx-auto my-auto grid w-full max-w-[1480px] grid-cols-1 items-end gap-10 px-6 md:px-10 lg:grid-cols-12 lg:px-12"
        >
          {/* Left Editorial Stack */}
          <div className="lg:col-span-6">
            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#09090B]/15 bg-white px-4 py-1.5 text-[12.5px] font-semibold text-[#09090B] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#E11D48]" />
              <span>Gaya Workshop · Open 10:30 AM – 9:00 PM</span>
            </div>

            <h1 className="text-[clamp(2.85rem,5vw,4.6rem)] font-bold leading-[1.04] tracking-[-0.035em] text-[#09090B]">
              Custom rigs, built
              <br />
              without compromise.
            </h1>

            <p className="mt-6 max-w-[44ch] text-[17px] leading-[1.6] text-[#27272A]">
              Hand-assembled end-to-end by one lead technician, 24-hour thermal
              burn-in tested, and delivered across India with full GST and
              insured transit.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link
                href="/configurator"
                className="inline-flex h-12 items-center justify-center rounded-full bg-[#09090B] px-7 text-[14.5px] font-semibold text-white shadow-[0_8px_24px_rgba(9,9,11,0.18)] transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] focus-visible:ring-offset-2"
              >
                Configure a build
              </Link>
              <Link
                href="/prebuilds"
                className="inline-flex h-12 items-center justify-center rounded-full border border-[#09090B]/20 bg-white px-6 text-[14.5px] font-semibold text-[#09090B] transition-colors hover:border-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] focus-visible:ring-offset-2"
              >
                Explore prebuilds
              </Link>
            </div>
          </div>

          {/* Right Bottom Docked Hardware Inspector — Zero Overlap on the GPU Glass */}
          <div className="flex flex-col items-start gap-3 lg:col-span-6 lg:items-end">
            <div className="w-full max-w-[390px] rounded-2xl border border-[#09090B]/12 bg-white/95 p-4 shadow-[0_18px_40px_rgba(9,9,11,0.10)] backdrop-blur-md">
              <div className="flex items-center gap-1.5 border-b border-[#09090B]/10 pb-3">
                {HERO_PINS.map((pin) => {
                  const active = pin.id === activePinId;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setActivePinId(pin.id)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                        active
                          ? "bg-[#09090B] text-white"
                          : "bg-[#F3F4F6] text-[#27272A] hover:bg-[#E4E4E7]"
                      }`}
                    >
                      {pin.shortLabel}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activePin.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="pt-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[15px] font-bold text-[#09090B]">
                      {activePin.label}
                    </p>
                    <span className="shrink-0 rounded-md bg-[#E11D48]/10 px-2 py-0.5 font-mono text-[11px] font-bold text-[#E11D48]">
                      {activePin.metric}
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] leading-[1.45] text-[#27272A]">
                    {activePin.detail}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* Bottom Anchored Proof Strip + Scroll Cue */}
        <div className="relative z-10 mx-auto mt-12 w-full max-w-[1480px] px-6 md:px-10 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-6 border-t border-[#09090B]/15 pt-6 sm:flex-row sm:items-center">
            <div className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4 sm:gap-x-10">
              <div>
                <p className="text-[22px] font-bold leading-none tracking-[-0.02em] text-[#09090B] tabular-nums">
                  24H
                </p>
                <p className="mt-1.5 text-[12.5px] font-medium text-[#27272A]">
                  Burn-in tested
                </p>
              </div>
              <div>
                <p className="whitespace-nowrap text-[22px] font-bold leading-none tracking-[-0.02em] text-[#09090B] tabular-nums">
                  &lt;24 dBA
                </p>
                <p className="mt-1.5 text-[12.5px] font-medium text-[#27272A]">
                  Acoustic floor
                </p>
              </div>
              <div>
                <p className="text-[22px] font-bold leading-none tracking-[-0.02em] text-[#09090B] tabular-nums">
                  3-Year
                </p>
                <p className="mt-1.5 text-[12.5px] font-medium text-[#27272A]">
                  Full warranty
                </p>
              </div>
              <div>
                <p className="text-[22px] font-bold leading-none tracking-[-0.02em] text-[#09090B] tabular-nums">
                  100%
                </p>
                <p className="mt-1.5 text-[12.5px] font-medium text-[#27272A]">
                  Insured transit
                </p>
              </div>
            </div>

            <a
              href="#lineup"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#09090B]/15 bg-white px-4 py-2 text-[13px] font-semibold text-[#09090B] shadow-sm transition-colors hover:border-[#09090B]"
            >
              <span>Explore systems</span>
              <ArrowDown className="h-3.5 w-3.5 text-[#E11D48]" />
            </a>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 02 — FLAGSHIP SYSTEMS STAGE (Solid Studio Architectural Stage)
         ===================================================================== */}
      <section
        ref={lineupRef}
        id="lineup"
        className="relative flex min-h-screen flex-col justify-center overflow-hidden border-t border-[#09090B]/15 bg-[#F2F3F5] py-20 text-[#09090B] lg:py-24"
      >
        <div className="relative z-10 mx-auto w-full max-w-[1480px] px-6 md:px-10 lg:px-12">
          {/* Header + Single-Row Underlined System Switcher */}
          <div className="flex flex-col items-start justify-between gap-8 border-b-2 border-[#09090B] pb-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[#E11D48]">
                02 / Flagship Systems
              </p>
              <h2 className="mt-2 text-[clamp(2.4rem,4.2vw,3.75rem)] font-bold leading-[1.04] tracking-[-0.035em] text-[#09090B]">
                Pick your architecture.
              </h2>
            </div>

            <div className="flex w-full gap-2 overflow-x-auto pb-1 lg:w-auto lg:gap-7 lg:pb-0">
              {PREBUILDS_DATA.map((rig, idx) => {
                const active = idx === activeRigIdx;
                return (
                  <button
                    key={rig.slug}
                    type="button"
                    onClick={() => setActiveRigIdx(idx)}
                    className={`relative shrink-0 cursor-pointer whitespace-nowrap pb-3 text-left text-[14px] font-bold transition-colors ${
                      active
                        ? "text-[#09090B]"
                        : "text-[#52525B] hover:text-[#09090B]"
                    }`}
                  >
                    <span className="mr-2 font-mono text-[11.5px] font-bold text-[#E11D48]">
                      0{idx + 1}
                    </span>
                    {rig.name}
                    {active && (
                      <motion.span
                        layoutId="lineupUnderline"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 32,
                        }}
                        className="absolute inset-x-0 -bottom-[2px] h-[3px] bg-[#E11D48]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Column Connected Product Stage */}
          <div className="mt-12 grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Live Spec Panel */}
            <div className="lg:col-span-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeRig.slug}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[12.5px] font-bold text-[#E11D48]">
                      {activeRig.id}
                    </span>
                    <span className="rounded-full border border-[#09090B]/20 bg-white px-3 py-1 font-mono text-[11px] font-bold text-[#09090B] shadow-sm">
                      {activeRig.badge}
                    </span>
                  </div>

                  <h3 className="mt-4 text-[clamp(2.2rem,3.4vw,3.1rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[#09090B]">
                    {activeRig.name}
                  </h3>

                  <p className="mt-4 max-w-[42ch] text-[16.5px] leading-[1.6] text-[#18181B]">
                    {activeRig.tagline}
                  </p>

                  {/* Spec Lines */}
                  <div className="mt-7 space-y-3 border-y border-[#09090B]/20 py-5">
                    {activeRig.cardSpecs.map((spec) => (
                      <div
                        key={spec}
                        className="flex items-center gap-3 text-[15.5px] font-semibold text-[#09090B]"
                      >
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#E11D48]" />
                        <span>{spec}</span>
                      </div>
                    ))}
                  </div>

                  {/* Live Acoustic / Thermal / Power Mini Bento */}
                  <div className="mt-6 grid grid-cols-3 gap-3.5">
                    <div className="rounded-2xl border border-[#09090B]/15 bg-white p-4 shadow-[0_6px_18px_rgba(9,9,11,0.05)]">
                      <Volume2 className="h-4.5 w-4.5 text-[#E11D48]" />
                      <p className="mt-2.5 text-[21px] font-bold text-[#09090B] tabular-nums">
                        {activeRig.acousticDba} dBA
                      </p>
                      <p className="text-[12px] font-medium text-[#3F3F46]">
                        Noise floor
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#09090B]/15 bg-white p-4 shadow-[0_6px_18px_rgba(9,9,11,0.05)]">
                      <Gauge className="h-4.5 w-4.5 text-[#E11D48]" />
                      <p className="mt-2.5 text-[21px] font-bold text-[#09090B] tabular-nums">
                        {activeRig.peakTempC}°C
                      </p>
                      <p className="text-[12px] font-medium text-[#3F3F46]">
                        Peak load
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#09090B]/15 bg-white p-4 shadow-[0_6px_18px_rgba(9,9,11,0.05)]">
                      <Zap className="h-4.5 w-4.5 text-[#E11D48]" />
                      <p className="mt-2.5 text-[21px] font-bold text-[#09090B] tabular-nums">
                        {activeRig.powerDrawW}W
                      </p>
                      <p className="text-[12px] font-medium text-[#3F3F46]">
                        Draw peak
                      </p>
                    </div>
                  </div>

                  {/* Price & CTAs */}
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-5">
                    <div>
                      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#3F3F46]">
                        Starting at (incl. GST)
                      </p>
                      <p className="text-[38px] font-bold leading-tight tracking-[-0.03em] text-[#09090B] tabular-nums">
                        {formatINR(activeRig.slug, activeRig.basePrice)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        href={`/prebuilds/${activeRig.slug}`}
                        className="inline-flex h-12 items-center justify-center rounded-full bg-[#09090B] px-7 text-[14.5px] font-bold text-white shadow-[0_10px_24px_rgba(9,9,11,0.18)] transition-transform hover:scale-[1.02]"
                      >
                        Inspect build
                      </Link>
                      <a
                        href="#architecture"
                        className="inline-flex h-12 items-center justify-center rounded-full border border-[#09090B]/25 bg-white px-5 text-[14px] font-semibold text-[#09090B] transition-colors hover:border-[#09090B]"
                      >
                        View teardown
                      </a>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Grounded High-Impact Studio Stage */}
            <div className="flex items-center justify-center lg:col-span-7">
              <div className="relative flex h-[430px] w-full items-center justify-center overflow-hidden rounded-3xl border border-[#09090B]/15 bg-gradient-to-b from-white to-[#EAECEF] p-6 shadow-[0_24px_60px_rgba(9,9,11,0.09)] sm:h-[500px] lg:h-[580px]">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-6 top-5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#52525B]"
                >
                  {activeRig.id} // Studio Render
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-6 top-5 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#09090B]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#E11D48]" />
                  In Stock · Custom Built
                </span>

                <motion.div
                  style={
                    prefersReducedMotion
                      ? undefined
                      : { y: lineupStageY, scale: lineupStageScale }
                  }
                  className="relative flex h-full w-full items-center justify-center will-change-transform"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeRig.slug}
                      initial={{ opacity: 0, scale: 0.92, y: 18 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 1.03, y: -14 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="flex h-full w-full items-center justify-center p-4"
                    >
                      <StudioImage
                        src={activeRig.image}
                        alt={activeRig.name}
                        className="max-h-[92%] w-full object-contain drop-shadow-[0_34px_56px_rgba(9,9,11,0.24)]"
                      />
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 03 — CONNECTED TEARDOWN LAB (SVG Connector Lines + Accordion)
         ===================================================================== */}
      <section
        ref={teardownRef}
        id="architecture"
        className="relative flex min-h-screen flex-col justify-center border-t border-[#09090B]/15 bg-white py-20 lg:py-24"
      >
        <div className="mx-auto w-full max-w-[1480px] px-6 md:px-10 lg:px-12">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b-2 border-[#09090B] pb-6">
            <div>
              <p className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[#E11D48]">
                03 / Internal Teardown
              </p>
              <h2 className="mt-2 text-[clamp(2.4rem,4.2vw,3.6rem)] font-bold leading-[1.04] tracking-[-0.035em] text-[#09090B]">
                Engineered from the inside out.
              </h2>
            </div>

            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#09090B]/20 bg-[#F2F3F5] px-4 py-2 text-[13px] font-bold text-[#09090B] shadow-sm">
              <Cpu className="h-4 w-4 text-[#E11D48]" />
              <span>Inspecting: {activeRig.name}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Connected Zone Selector */}
            <div className="space-y-3 lg:col-span-5">
              {TEARDOWN_ZONES.map((zone, idx) => {
                const active = activeZoneIdx === idx;
                return (
                  <button
                    key={zone.num}
                    type="button"
                    onClick={() => setActiveZoneIdx(idx)}
                    onMouseEnter={() => setActiveZoneIdx(idx)}
                    className={`relative w-full cursor-pointer rounded-2xl border-2 p-5 text-left transition-all ${
                      active
                        ? "border-[#09090B] bg-[#09090B] text-white shadow-[0_20px_44px_rgba(9,9,11,0.20)]"
                        : "border-[#09090B]/15 bg-[#F4F5F7] text-[#09090B] hover:border-[#09090B]/40 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`font-mono text-[13px] font-bold ${
                            active ? "text-[#E11D48]" : "text-[#3F3F46]"
                          }`}
                        >
                          {zone.num}
                        </span>
                        <span className="text-[17px] font-bold">
                          {zone.title}
                        </span>
                      </div>
                      <span
                        className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-bold ${
                          active
                            ? "bg-white/15 text-white"
                            : "bg-white text-[#27272A] ring-1 ring-[#09090B]/10"
                        }`}
                      >
                        {zone.metric}
                      </span>
                    </div>

                    {active && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="mt-3 pl-8"
                      >
                        <p className="text-[14.5px] leading-[1.6] text-[#E4E4E7]">
                          {zone.desc}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {zone.specs.map((spec) => (
                            <span
                              key={spec}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1 font-mono text-[11.5px] font-semibold text-white"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-[#E11D48]" />
                              {spec}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Blueprint Exploded Diagram with Live Animated SVG Connector */}
            <div className="lg:col-span-7">
              <div
                className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-3xl border border-[#09090B]/18 bg-[#F2F3F5] p-6 shadow-[0_24px_60px_rgba(9,9,11,0.08)] sm:p-10"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(9,9,11,0.13) 1px, transparent 1px)",
                  backgroundSize: "22px 22px",
                }}
              >
                <motion.div
                  style={prefersReducedMotion ? undefined : { y: teardownY }}
                  className="relative h-full w-full will-change-transform"
                >
                  <StudioImage
                    src="/images/pc-exploded.png"
                    alt="Exploded 3D Custom PC Architecture"
                    loading="lazy"
                    className="h-full w-full object-contain drop-shadow-[0_28px_48px_rgba(9,9,11,0.18)]"
                  />

                  {/* Dynamic SVG Connector Line from Active Edge Directly to Active Pin */}
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full sm:block"
                  >
                    <motion.line
                      key={activeZone.num}
                      x1="0"
                      y1="50"
                      x2={activeZone.pinX}
                      y2={activeZone.pinY}
                      stroke="#E11D48"
                      strokeWidth="0.45"
                      strokeDasharray="1.5 1.2"
                      initial={
                        prefersReducedMotion
                          ? { pathLength: 1 }
                          : { pathLength: 0 }
                      }
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </svg>

                  {/* Interactive Pin Reticles */}
                  <div className="pointer-events-none absolute inset-0 z-30">
                    {TEARDOWN_ZONES.map((zone, idx) => {
                      const active = idx === activeZoneIdx;
                      return (
                        <button
                          key={zone.num}
                          type="button"
                          onClick={() => setActiveZoneIdx(idx)}
                          aria-label={`Select zone ${zone.title}`}
                          style={{
                            left: `${zone.pinX}%`,
                            top: `${zone.pinY}%`,
                          }}
                          className="pointer-events-auto absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full"
                        >
                          <span
                            className={`absolute inset-0 rounded-full transition-transform duration-300 ${
                              active
                                ? "scale-125 bg-[#E11D48]/25 ring-2 ring-[#E11D48]/50"
                                : "scale-75 bg-white/75 shadow-sm"
                            }`}
                          />
                          <span
                            className={`relative h-3.5 w-3.5 rounded-full border-2 border-white shadow-md ${
                              active ? "bg-[#E11D48]" : "bg-[#09090B]"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </motion.div>

                {/* Docked Bottom-Right Active Zone Readout inside Stage */}
                <div className="absolute bottom-4 right-4 z-30 rounded-xl border border-[#09090B]/15 bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-md">
                  <p className="font-mono text-[11px] font-bold text-[#E11D48]">
                    Zone {activeZone.num} active
                  </p>
                  <p className="text-[14px] font-bold text-[#09090B]">
                    {activeZone.shortLabel}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 04 — SIGNATURE FLEET CATALOG (Full-Viewport Soft Studio Grid)
         ===================================================================== */}
      <section
        id="builds"
        className="flex min-h-screen flex-col justify-center border-t border-[#09090B]/15 bg-[#F2F3F5] py-20 lg:py-24"
      >
        <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-10 px-6 md:px-10 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-6 border-b-2 border-[#09090B] pb-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[#E11D48]">
                04 / Signature Catalog
              </p>
              <h2 className="mt-2 text-[clamp(2.4rem,4.2vw,3.6rem)] font-bold leading-[1.04] tracking-[-0.035em] text-[#09090B]">
                Curated for peak workloads.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#09090B]/20 bg-white p-1.5 shadow-sm sm:flex-nowrap">
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveFilter(tab)}
                    className={`relative cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-[#27272A] hover:text-[#09090B]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="catalogFilterPill"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[#09090B]"
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visibleBuilds.map((build, idx) => (
              <motion.div
                key={build.slug}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.42,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -5 }}
              >
                <HardwareCard
                  slug={build.slug}
                  id={build.id}
                  name={build.name}
                  price={formatINR(build.slug, build.basePrice)}
                  badge={build.badge}
                  flagship={build.flagship}
                  image={build.image}
                  specs={build.cardSpecs}
                  variant="vertical"
                />
              </motion.div>
            ))}
          </div>

          {/* Strong Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[#09090B]/15 bg-white px-7 py-5 shadow-[0_12px_30px_rgba(9,9,11,0.06)]">
            <p className="text-[15px] font-medium text-[#27272A]">
              Want custom components, water-cooling, or studio color matching?
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/configurator"
                className="inline-flex h-11 items-center justify-center rounded-full bg-[#09090B] px-5 text-[13.5px] font-semibold text-white transition-transform hover:scale-[1.02]"
              >
                Launch Configurator
              </Link>
              <Link
                href="/prebuilds"
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-[#09090B]/20 bg-white px-5 text-[13.5px] font-semibold text-[#09090B] transition-colors hover:border-[#09090B]"
              >
                View full catalog
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 05 — 24-HOUR STRESS LAB TELEMETRY (Clean Light Studio Lab)
         ===================================================================== */}
      <section
        id="telemetry"
        className="flex min-h-[90vh] flex-col justify-center border-t border-[#09090B]/15 bg-white py-20 text-[#09090B] lg:py-24"
      >
        <div className="mx-auto grid w-full max-w-[1480px] grid-cols-1 items-center gap-12 px-6 md:px-10 lg:grid-cols-12 lg:gap-16 lg:px-12">
          {/* Left Narrative & Key Proof */}
          <div className="flex flex-col gap-8 lg:col-span-5">
            <div>
              <p className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[#E11D48]">
                05 / The Workshop Standard
              </p>
              <h2 className="mt-2 text-[clamp(2.4rem,4.2vw,3.5rem)] font-bold leading-[1.04] tracking-[-0.035em] text-[#09090B]">
                Tested to the limit before it ships.
              </h2>
              <p className="mt-5 text-[16.5px] leading-[1.6] text-[#18181B]">
                Every GAMERZWORKSHOP rig is hand-built by a single lead
                technician, soaked for 24 continuous hours, and delivered with a
                signed thermal and acoustic certification report.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t-2 border-[#09090B] pt-6">
              <div>
                <p className="text-[28px] font-bold tracking-[-0.02em] text-[#09090B] tabular-nums">
                  24H
                </p>
                <p className="mt-1 text-[13px] font-medium text-[#3F3F46]">
                  Continuous burn-in
                </p>
              </div>
              <div>
                <p className="whitespace-nowrap text-[28px] font-bold tracking-[-0.02em] text-[#09090B] tabular-nums">
                  {currentWorkload.noise}
                </p>
                <p className="mt-1 text-[13px] font-medium text-[#3F3F46]">
                  Acoustic reading
                </p>
              </div>
              <div>
                <p className="text-[28px] font-bold tracking-[-0.02em] text-[#09090B] tabular-nums">
                  3-Year
                </p>
                <p className="mt-1 text-[13px] font-medium text-[#3F3F46]">
                  Workshop warranty
                </p>
              </div>
            </div>
          </div>

          {/* Right Crisp White Telemetry Lab Card */}
          <div className="rounded-3xl border-2 border-[#09090B]/15 bg-[#F4F5F7] p-6 shadow-[0_24px_60px_rgba(9,9,11,0.09)] sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#09090B]/10 pb-5">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[#E11D48]" />
                <span className="font-mono text-[12px] font-bold text-[#09090B]">
                  QC Telemetry · Unit #GW-0942
                </span>
              </div>

              <div className="flex items-center gap-1 rounded-full border border-[#09090B]/12 bg-white p-1 shadow-sm">
                {(Object.keys(WORKLOAD_PROFILES) as WorkloadId[]).map((id) => {
                  const active = activeWorkload === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveWorkload(id)}
                      className={`relative cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                        active
                          ? "text-white"
                          : "text-[#3F3F46] hover:text-[#09090B]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="labWorkloadPill"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 34,
                          }}
                          className="absolute inset-0 rounded-full bg-[#09090B]"
                        />
                      )}
                      <span className="relative z-10">
                        {WORKLOAD_PROFILES[id].label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean Light Studio SVG Thermal Chart */}
            <div className="my-6 rounded-2xl border border-[#09090B]/10 bg-white p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-[13px] font-medium text-[#27272A]">
                <span>{currentWorkload.note}</span>
                <div className="flex items-center gap-5 font-semibold text-[#09090B]">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-[3px] w-4 rounded-full bg-[#E11D48]" />
                    GPU {currentWorkload.gpuTemp}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-[3px] w-4 rounded-full bg-[#09090B]" />
                    CPU {currentWorkload.cpuTemp}
                  </span>
                </div>
              </div>

              <svg
                viewBox="0 0 600 170"
                className="h-[180px] w-full overflow-visible"
                role="img"
                aria-label="24-hour thermal stability telemetry chart"
              >
                <defs>
                  <linearGradient id="gpuGlowFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E11D48" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#E11D48" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {[30, 82, 134].map((y, i) => (
                  <g key={y}>
                    <line
                      x1="46"
                      y1={y}
                      x2="592"
                      y2={y}
                      stroke="rgba(9,9,11,0.12)"
                      strokeWidth="1"
                      strokeDasharray={i === 1 ? "4 4" : undefined}
                    />
                    <text
                      x="0"
                      y={y + 4}
                      fill="#27272A"
                      fontSize="12"
                      fontWeight="600"
                      className="font-mono"
                    >
                      {["80°C", "60°C", "40°C"][i]}
                    </text>
                  </g>
                ))}

                <motion.path
                  key={`area-${activeWorkload}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4 }}
                  d={currentWorkload.gpuArea}
                  fill="url(#gpuGlowFill)"
                />

                <motion.path
                  key={`cpu-${activeWorkload}`}
                  initial={prefersReducedMotion ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  fill="none"
                  stroke="#09090B"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d={currentWorkload.cpuPath}
                />

                <motion.path
                  key={`gpu-${activeWorkload}`}
                  initial={prefersReducedMotion ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  fill="none"
                  stroke="#E11D48"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d={currentWorkload.gpuPath}
                />

                {["00H", "06H", "12H", "18H", "24H"].map((label, idx) => (
                  <text
                    key={label}
                    x={46 + idx * 130}
                    y="162"
                    fill="#27272A"
                    fontSize="12"
                    fontWeight="600"
                    className="font-mono"
                  >
                    {label}
                  </text>
                ))}
              </svg>
            </div>

            {/* High-Contrast Certification Checklist */}
            <div className="divide-y divide-[#09090B]/10">
              <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-[15px]">
                <span className="flex items-center gap-3 font-semibold text-[#09090B]">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#059669]" />
                  OCCT 24-hour full-load stability
                </span>
                <span
                  className={`rounded-md px-3 py-1 font-mono text-[11.5px] font-bold ${
                    currentWorkload.statusTone === "emerald"
                      ? "bg-[#10B981]/12 text-[#047857]"
                      : "bg-[#E11D48]/10 text-[#BE123C]"
                  }`}
                >
                  {currentWorkload.status}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-[15px]">
                <span className="flex items-center gap-3 font-semibold text-[#09090B]">
                  <Fan className="h-4.5 w-4.5 text-[#E11D48]" />
                  Custom braided cable &amp; airflow audit
                </span>
                <span className="rounded-md bg-[#E4E4E7] px-3 py-1 font-mono text-[11.5px] font-bold text-[#09090B]">
                  PASS · SIGNED
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-[15px]">
                <span className="flex items-center gap-3 font-semibold text-[#09090B]">
                  <ShieldCheck className="h-4.5 w-4.5 text-[#E11D48]" />
                  Anti-static foam-injected transit crate
                </span>
                <span className="rounded-md bg-[#E4E4E7] px-3 py-1 font-mono text-[11.5px] font-bold text-[#09090B]">
                  INSURED · READY
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          HIGH-CONTRAST ARCHITECTURAL FOOTER
         ===================================================================== */}
      <footer className="border-t border-white/15 bg-[#09090B] pb-28 pt-16 text-white">
        <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-14 px-6 md:px-10 lg:px-12">
          {/* Closing CTA Row */}
          <div className="flex flex-col items-start justify-between gap-6 border-b border-white/15 pb-12 lg:flex-row lg:items-center">
            <h2 className="text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
              Ready to spec your machine?
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/configurator"
                className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-white px-7 text-[14.5px] font-bold text-[#09090B] transition-transform hover:scale-[1.02]"
              >
                <span className="h-2 w-2 rounded-full bg-[#E11D48]" />
                Start your build
              </Link>
              <a
                href={`https://wa.me/${WORKSHOP_INFO.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-6 text-[14px] font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp concierge
              </a>
            </div>
          </div>

          {/* 4-Column High-Contrast Directory */}
          <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
            <div className="col-span-2 flex flex-col gap-4 md:col-span-1">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/gw-logo.png"
                  alt="GAMERZWORKSHOP"
                  className="h-8 w-8 object-contain"
                />
                <span className="text-[17px] font-bold tracking-[-0.02em] text-white">
                  GAMERZWORKSHOP
                </span>
              </div>
              <p className="max-w-[280px] text-[14.5px] leading-[1.6] text-[#E4E4E7]">
                Hand-built custom PCs engineered in Gaya, Bihar for quiet,
                sustained flagship performance.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="font-mono text-[12px] font-bold tracking-[0.06em] text-white">
                Systems
              </h3>
              <Link
                href="/configurator"
                className="text-[14.5px] text-[#E4E4E7] transition-colors hover:text-white"
              >
                Custom Configurator
              </Link>
              <Link
                href="/prebuilds/gw-01-studio"
                className="text-[14.5px] text-[#E4E4E7] transition-colors hover:text-white"
              >
                Studio Silence
              </Link>
              <Link
                href="/prebuilds/gw-02-apex"
                className="text-[14.5px] text-[#E4E4E7] transition-colors hover:text-white"
              >
                Apex 4K Ultra
              </Link>
              <Link
                href="/prebuilds/gw-03-monolith"
                className="text-[14.5px] text-[#E4E4E7] transition-colors hover:text-white"
              >
                Monolith AI
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="font-mono text-[12px] font-bold tracking-[0.06em] text-white">
                Workshop
              </h3>
              <Link
                href="/process"
                className="text-[14.5px] text-[#E4E4E7] transition-colors hover:text-white"
              >
                Process &amp; Stress Lab
              </Link>
              <Link
                href="/gallery"
                className="text-[14.5px] text-[#E4E4E7] transition-colors hover:text-white"
              >
                Client Gallery
              </Link>
              <Link
                href="/about"
                className="text-[14.5px] text-[#E4E4E7] transition-colors hover:text-white"
              >
                About &amp; Reviews
              </Link>
              <Link
                href="/support"
                className="text-[14.5px] text-[#E4E4E7] transition-colors hover:text-white"
              >
                Support &amp; Warranty
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="font-mono text-[12px] font-bold tracking-[0.06em] text-white">
                Visit &amp; Contact
              </h3>
              <p className="text-[14.5px] leading-[1.6] text-[#E4E4E7]">
                {WORKSHOP_INFO.address}
              </p>
              <a
                href={WORKSHOP_INFO.phoneHref}
                className="font-mono text-[14.5px] font-bold text-white transition-colors hover:text-[#E11D48]"
              >
                {WORKSHOP_INFO.phoneDisplay}
              </a>
              <p className="text-[13.5px] leading-[1.55] text-[#D4D4D8]">
                {WORKSHOP_INFO.hours}
              </p>
            </div>
          </div>

          {/* Bottom Legal Row */}
          <div className="flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-7 sm:flex-row sm:items-center">
            <p className="text-[13.5px] text-[#E4E4E7]">
              © 2026 GAMERZWORKSHOP. All rights reserved.
            </p>
            <p className="font-mono text-[13px] font-semibold text-white">
              {WORKSHOP_INFO.ratingSummary}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
