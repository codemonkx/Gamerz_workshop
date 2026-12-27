"use client";

import { Link } from "next-view-transitions";
import { WORKSHOP_INFO } from "@/lib/workshop";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { HardwareCard } from "@/components/HardwareCard";
import { PREBUILDS_DATA } from "@/lib/prebuilds";
import { ArrowDown } from "lucide-react";

type FilterCategory = "All Builds" | "4K Gaming" | "Creator" | "AI / Render";
type WorkloadId = "gaming" | "render" | "idle";

const PAGE_SECTIONS = [
  { id: "hero", label: "01 Studio" },
  { id: "lineup", label: "02 Lineup" },
  { id: "architecture", label: "03 Inside Out" },
  { id: "builds", label: "04 Prebuilds" },
  { id: "about", label: "05 Telemetry" },
] as const;

const PREBUILD_INR_PRICES: Record<string, number> = {
  "gw-01-studio": 295000,
  "gw-02-apex": 415000,
  "gw-03-monolith": 760000,
  "gw-04-compact": 245000,
};

function formatRigPriceINR(slug: string, fallbackUsd: number): string {
  const inr =
    PREBUILD_INR_PRICES[slug] ?? Math.round((fallbackUsd * 85) / 1000) * 1000;
  return `₹${inr.toLocaleString("en-IN")}`;
}

const HERO_HOTSPOTS = [
  {
    id: "cooling",
    label: "360mm Liquid Loop",
    spec: "24 dBA acoustic floor · Push-pull static pressure",
    posClass: "top-[24%] right-[23%]",
    cardClass: "right-7 top-1/2 -translate-y-1/2",
    lineClass: "w-14 lg:w-20",
  },
  {
    id: "gpu",
    label: "RTX 5090 Architecture",
    spec: "Vertical cold-air intake · 62°C max sustained load",
    posClass: "top-[58%] right-[33%]",
    cardClass: "right-7 top-1/2 -translate-y-1/2",
    lineClass: "w-24 lg:w-36 xl:w-44",
  },
  {
    id: "chassis",
    label: "Brushed Aluminum Frame",
    spec: "CNC anodized front panel · Hand-combed paracord leads",
    posClass: "top-[44%] right-[11%]",
    cardClass: "right-7 top-1/2 -translate-y-1/2",
    lineClass: "w-14 lg:w-20",
  },
] as const;

const ARCHITECTURE_SPECS = [
  {
    num: "01",
    title: "Chassis & Airflow",
    desc: "Precision-machined aluminum enclosure engineered for laminar front-to-back intake with zero turbulent dead zones.",
    pills: ["ANODIZED 6061", "LAMINAR FLOW"],
    dotPos: "top-[32%] right-[16%]",
    calloutLabel: "CNC Aluminum Mesh",
  },
  {
    num: "02",
    title: "GPU Thermal Path",
    desc: "Direct bottom-to-top cold air intake feeds the triple-fan GPU directly, keeping peak temps under 62°C at whisper-quiet RPM.",
    pills: ["RTX 5090 READY", "62°C MAX LOAD"],
    dotPos: "top-[64%] left-[44%]",
    calloutLabel: "Triple-Fan Cold Intake",
  },
  {
    num: "03",
    title: "Liquid Cooling",
    desc: "Custom-calibrated static pressure fans and a silent matte-black pump block maintain sustained boost clocks under 24 dBA.",
    pills: ["24 dBA FLOOR", "360MM RAD"],
    dotPos: "top-[16%] right-[24%]",
    calloutLabel: "360mm Top Radiator",
  },
  {
    num: "04",
    title: "Cable Routing",
    desc: "Hand-combed paracord sleeved leads measured to the millimeter for clean internal geometry and unobstructed rear exhaust.",
    pills: ["HAND-COMBED", "ZERO SAG"],
    dotPos: "top-[42%] left-[56%]",
    calloutLabel: "Paracord Sleeved Leads",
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
    gpuPoints: string;
    cpuPoints: string;
    status: string;
  }
> = {
  gaming: {
    label: "4K Gaming",
    gpuTemp: "61°C",
    cpuTemp: "56°C",
    noise: "23.8 dBA",
    note: "Sustained Cyberpunk 4K Path-Tracing loop · 24h continuous",
    gpuPoints:
      "36,66 86,58 136,56 186,57 236,55 286,56 336,55 386,57 436,56 486,55 536,56 594,55",
    cpuPoints:
      "36,78 86,70 136,68 186,69 236,67 286,69 336,68 386,67 436,69 486,68 536,67 594,68",
    status: "PASS · 0 ERRORS",
  },
  render: {
    label: "AI Render",
    gpuTemp: "67°C",
    cpuTemp: "63°C",
    noise: "26.4 dBA",
    note: "Dual-load Blender Cycles + LLM inference soak test · 24h continuous",
    gpuPoints:
      "36,56 86,46 136,44 186,45 236,43 286,44 336,42 386,44 436,43 486,44 536,42 594,43",
    cpuPoints:
      "36,68 86,56 136,54 186,55 236,53 286,54 336,53 386,54 436,52 486,53 536,52 594,53",
    status: "PASS · ZERO THROTTLE",
  },
  idle: {
    label: "Idle / Studio",
    gpuTemp: "34°C",
    cpuTemp: "31°C",
    noise: "18.2 dBA",
    note: "Zero-RPM fan stop curve engaged for silent audio & edit rooms",
    gpuPoints:
      "36,108 86,106 136,107 186,106 236,105 286,106 336,105 386,106 436,105 486,106 536,105 594,105",
    cpuPoints:
      "36,114 86,112 136,113 186,112 236,111 286,112 336,111 386,112 436,111 486,112 536,111 594,111",
    status: "SILENT · ZERO-RPM",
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
        className={`flex items-center justify-center rounded-2xl border border-dashed border-[#0A0A0A]/15 bg-[#FAFAFA] font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B] ${className ?? ""}`}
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
  const [activeHotspot, setActiveHotspot] = useState<string>("gpu");
  const [activeLineupIdx, setActiveLineupIdx] = useState(1); // Apex 4K default
  const [activeSpecIdx, setActiveSpecIdx] = useState(0);
  const [activeFilter, setActiveFilter] = useState<FilterCategory>("All Builds");
  const [activeWorkload, setActiveWorkload] = useState<WorkloadId>("gaming");
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [mounted, setMounted] = useState(false);

  const rawReducedMotion = useReducedMotion();
  const prefersReducedMotion = mounted && Boolean(rawReducedMotion);

  useEffect(() => {
    setMounted(true);
  }, []);

  const heroRef = useRef<HTMLElement>(null);
  const lineupRef = useRef<HTMLElement>(null);
  const archRef = useRef<HTMLElement>(null);

  // Global top scroll progress rail
  const { scrollYProgress: pageScroll } = useScroll();
  const smoothPageScroll = useSpring(pageScroll, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  // Section 01 — Studio Hero scroll parallax
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroBgScale = useTransform(heroScroll, [0, 1], [1, 1.07]);
  const heroBgY = useTransform(heroScroll, [0, 1], [0, 56]);
  const heroCopyY = useTransform(heroScroll, [0, 1], [0, -40]);
  const heroCopyOpacity = useTransform(heroScroll, [0, 0.78], [1, 0.2]);

  // Section 02 — Flagship Lineup scroll-linked parallax
  const { scrollYProgress: lineupScroll } = useScroll({
    target: lineupRef,
    offset: ["start end", "end start"],
  });
  const lineupPcY = useTransform(lineupScroll, [0, 0.5, 1], [44, 0, -32]);
  const lineupPcScale = useTransform(
    lineupScroll,
    [0, 0.45, 1],
    [0.93, 1.02, 0.98]
  );

  // Section 03 — Internal Architecture scroll-linked parallax
  const { scrollYProgress: archScroll } = useScroll({
    target: archRef,
    offset: ["start end", "end start"],
  });
  const archPcY = useTransform(archScroll, [0, 0.5, 1], [36, 0, -28]);
  const archPcScale = useTransform(archScroll, [0, 0.5, 1], [0.96, 1.02, 0.99]);

  // Track active section via IntersectionObserver (zero scroll-event setState)
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    PAGE_SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            setActiveSection(id);
          }
        },
        { rootMargin: "-40% 0px -45% 0px", threshold: 0 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const activeRig = PREBUILDS_DATA[activeLineupIdx] ?? PREBUILDS_DATA[0];
  const visibleBuilds = PREBUILDS_DATA.filter((b) =>
    b.homeCategories.includes(activeFilter)
  );
  const currentWorkload = WORKLOAD_PROFILES[activeWorkload];

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#FAFAFA] text-[#0A0A0A]">
      {/* Global Top Precision Scroll Rail */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothPageScroll }}
          className="fixed left-0 right-0 top-0 z-[60] h-[2px] origin-left bg-[#E11D48]"
        />
      )}

      {/* Persistent Floating Desktop Section Rail */}
      <nav
        aria-label="Homepage sections"
        className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-2.5 rounded-full border border-[#0A0A0A]/20 bg-white px-3 py-3.5 shadow-[0_12px_32px_rgba(10,10,10,0.14)] xl:right-5 xl:flex"
      >
        {PAGE_SECTIONS.map((sec) => {
          const active = activeSection === sec.id;
          const num = sec.label.slice(0, 2);
          return (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              aria-label={sec.label}
              className="group relative flex items-center gap-2 py-0.5 font-mono text-[12px]"
            >
              <span
                className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-full border border-[#0A0A0A]/15 bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#0A0A0A] opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100"
              >
                {sec.label}
              </span>
              <span
                className={`text-[12px] tabular-nums transition-colors ${
                  active
                    ? "font-extrabold text-[#E11D48]"
                    : "font-bold text-[#18181B] group-hover:text-[#0A0A0A]"
                }`}
              >
                {num}
              </span>
              <span
                className={`rounded-full transition-all duration-300 ${
                  active
                    ? "h-2.5 w-2.5 bg-[#E11D48] ring-4 ring-[#E11D48]/20"
                    : "h-2 w-2 bg-[#0A0A0A]/65 group-hover:bg-[#0A0A0A]"
                }`}
              />
            </a>
          );
        })}
      </nav>

      {/* ===================================================================
          SECTION 01 — STUDIO HERO (Scroll Parallax + Interactive Hotspots)
         =================================================================== */}
      <section
        ref={heroRef}
        id="hero"
        className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#ECEEF1] pb-8 pt-28 lg:pb-10 lg:pt-32"
      >
        {/* Full-Bleed Studio Photograph with Scroll Parallax */}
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
          <div className="absolute inset-0 bg-gradient-to-r from-[#F4F5F7]/95 via-[#F4F5F7]/70 to-transparent lg:from-[#F2F4F7]/90 lg:via-[#F4F5F7]/35 lg:to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white/75 to-transparent" />
        </motion.div>

        {/* Interactive Hardware Hotspots on the PC (Desktop) */}
        <div className="pointer-events-none absolute inset-0 z-30 hidden lg:block">
          {HERO_HOTSPOTS.map((spot) => {
            const isOpen = activeHotspot === spot.id;
            return (
              <div
                key={spot.id}
                className={`pointer-events-auto absolute ${spot.posClass} -translate-x-1/2 -translate-y-1/2`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-label={`${spot.label}: ${spot.spec}`}
                  onClick={() => setActiveHotspot(spot.id)}
                  onMouseEnter={() => setActiveHotspot(spot.id)}
                  className="group relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A]"
                >
                  <span
                    className={`absolute h-7 w-7 rounded-full transition-transform duration-300 ${
                      isOpen
                        ? "scale-100 bg-[#E11D48]/25"
                        : "scale-75 bg-white/40 group-hover:scale-100"
                    }`}
                  />
                  <span
                    className={`relative h-3 w-3 rounded-full border-2 border-white shadow-md transition-colors ${
                      isOpen ? "bg-[#E11D48]" : "bg-[#0A0A0A]"
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, x: 8, scale: 0.96 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 6, scale: 0.96 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className={`pointer-events-none absolute ${spot.cardClass} flex items-center`}
                    >
                      <div className="w-[232px] rounded-2xl border border-[#0A0A0A]/12 bg-white/95 px-3.5 py-2.5 shadow-[0_14px_34px_rgba(10,10,10,0.12)] backdrop-blur-md">
                        <p className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold tracking-[0.06em] text-[#E11D48]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#E11D48]" />
                          VERIFIED SPEC
                        </p>
                        <p className="mt-1 text-[14px] font-semibold leading-snug text-[#0A0A0A]">
                          {spot.label}
                        </p>
                        <p className="mt-1 text-[13px] leading-[1.45] text-[#3F3F46]">
                          {spot.spec}
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`h-[1.5px] bg-gradient-to-r from-[#E11D48]/50 to-[#E11D48] ${spot.lineClass}`}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Left Editorial Statement — Unified High-Contrast Stack */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { y: heroCopyY, opacity: heroCopyOpacity }
          }
          className="relative z-10 mx-auto my-auto w-full max-w-[1600px] px-6 py-10 will-change-transform md:px-10 lg:px-12"
        >
          <div className="max-w-[640px]">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#0A0A0A]/15 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#0A0A0A] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E11D48]" />
              <span>Gaya Workshop · Open 10:30 AM – 9:00 PM</span>
            </div>

            <h1 className="font-sans text-[clamp(2.6rem,4.2vw,4rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0A0A0A]">
              Custom rigs, built
              <br className="hidden sm:block" /> without compromise.
            </h1>

            <p className="mt-5 max-w-[38ch] text-[16px] leading-[1.6] text-[#27272A]">
              Hand-assembled by one lead technician, 24-hour thermal burn-in
              tested, and delivered across India with full GST &amp; insured
              transit.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/configurator"
                className="inline-flex h-12 items-center justify-center rounded-full bg-[#0A0A0A] px-7 text-[14px] font-semibold text-white shadow-sm transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2"
              >
                Configure a build
              </Link>
              <Link
                href="/prebuilds"
                className="inline-flex h-12 items-center justify-center rounded-full border border-[#0A0A0A]/20 bg-white px-6 text-[14px] font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2"
              >
                Explore prebuilds
              </Link>
            </div>

            {/* Anchored High-Contrast 4-Metric Proof Strip */}
            <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[#0A0A0A]/15 pt-6 sm:grid-cols-4">
              <div>
                <p className="font-sans text-[22px] font-bold leading-none tracking-[-0.02em] text-[#0A0A0A] sm:text-[26px]">
                  24H
                </p>
                <p className="mt-1.5 font-sans text-[12px] font-medium text-[#3F3F46]">
                  Burn-In Tested
                </p>
              </div>
              <div>
                <p className="font-sans whitespace-nowrap text-[22px] font-bold leading-none tracking-[-0.02em] text-[#0A0A0A] sm:text-[26px]">
                  &lt;24 dBA
                </p>
                <p className="mt-1.5 font-sans text-[12px] font-medium text-[#3F3F46]">
                  Acoustic Floor
                </p>
              </div>
              <div>
                <p className="font-sans text-[22px] font-bold leading-none tracking-[-0.02em] text-[#0A0A0A] sm:text-[26px]">
                  3-YR
                </p>
                <p className="mt-1.5 font-sans text-[12px] font-medium text-[#3F3F46]">
                  Full Warranty
                </p>
              </div>
              <div>
                <p className="font-sans text-[22px] font-bold leading-none tracking-[-0.02em] text-[#0A0A0A] sm:text-[26px]">
                  100%
                </p>
                <p className="mt-1.5 font-sans text-[12px] font-medium text-[#3F3F46]">
                  Insured Transit
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Bottom Scroll Cue */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1600px] items-center justify-center px-6 md:px-10 lg:px-12">
          <a
            href="#lineup"
            className="inline-flex items-center gap-2 rounded-full border border-[#0A0A0A]/15 bg-white/90 px-4 py-2 text-[12.5px] font-medium text-[#0A0A0A] shadow-sm backdrop-blur-md transition-colors hover:border-[#0A0A0A] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#E11D48]" />
            <span>Scroll to explore</span>
            <ArrowDown className="h-3.5 w-3.5 text-[#3F3F46]" />
          </a>
        </div>
      </section>

      {/* ===================================================================
          SECTION 02 — FLAGSHIP LINEUP STAGE (Scroll Depth + Live Rig Switcher)
         =================================================================== */}
      <section
        ref={lineupRef}
        id="lineup"
        className="flex min-h-screen flex-col justify-center border-t border-[#0A0A0A]/[0.08] bg-white py-24 lg:py-28"
      >
        <div className="mx-auto w-full max-w-[1600px] px-6 md:px-10 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E11D48]">
                02 // FLAGSHIP LINEUP
              </p>
              <h2 className="mt-2 font-sans text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0A0A0A]">
                Pick Your Architecture
              </h2>
            </div>

            {/* Interactive Rig Switcher Tabs — single row on desktop */}
            <div className="flex shrink-0 flex-wrap items-center gap-1 rounded-full border border-[#0A0A0A]/12 bg-[#FAFAFA] p-1 lg:flex-nowrap">
              {PREBUILDS_DATA.map((rig, idx) => {
                const active = idx === activeLineupIdx;
                return (
                  <button
                    key={rig.slug}
                    type="button"
                    onClick={() => setActiveLineupIdx(idx)}
                    className={`relative shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 py-2 text-[12px] font-semibold transition-colors xl:px-4 ${
                      active
                        ? "text-white"
                        : "text-[#3F3F46] hover:text-[#0A0A0A]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="lineupTabPill"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[#0A0A0A]"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      {active && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#E11D48]" />
                      )}
                      {rig.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Live Spec Panel */}
            <div className="lg:col-span-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeRig.slug}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[11px] font-bold text-[#E11D48]">
                      {activeRig.id}
                    </span>
                    <span className="rounded-full bg-[#FAFAFA] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0A0A0A] ring-1 ring-[#0A0A0A]/10">
                      {activeRig.badge}
                    </span>
                  </div>

                  <h3 className="mt-3 font-sans text-[32px] font-bold leading-[1.08] tracking-[-0.02em] text-[#0A0A0A] sm:text-[38px]">
                    {activeRig.name}
                  </h3>

                  <p className="mt-3 max-w-[44ch] text-[16px] leading-[1.6] text-[#27272A]">
                    {activeRig.tagline}
                  </p>

                  <div className="mt-6 space-y-2.5 border-y border-[#0A0A0A]/12 py-5">
                    {activeRig.cardSpecs.map((spec) => (
                      <div
                        key={spec}
                        className="flex items-center gap-2.5 font-sans text-[14.5px] font-medium text-[#18181B]"
                      >
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E11D48]" />
                        <span>{spec}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-mono text-[11px] font-semibold tracking-[0.06em] text-[#3F3F46]">
                        STARTING AT (INCL. GST)
                      </p>
                      <p className="font-sans text-[30px] font-bold tracking-[-0.02em] text-[#0A0A0A]">
                        {formatRigPriceINR(activeRig.slug, activeRig.basePrice)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        href={`/prebuilds/${activeRig.slug}`}
                        className="inline-flex h-11 items-center justify-center rounded-full bg-[#0A0A0A] px-6 text-[13.5px] font-semibold text-white transition-transform hover:scale-[1.02]"
                      >
                        Inspect build
                      </Link>
                      <Link
                        href="/configurator"
                        className="inline-flex h-11 items-center justify-center rounded-full border border-[#0A0A0A]/15 bg-white px-5 text-[13.5px] font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A]"
                      >
                        Customize
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Scroll-Linked Parallax Stage */}
            <div className="flex items-center justify-center lg:col-span-7">
              <div className="flex w-full items-center justify-center rounded-3xl border border-[#0A0A0A]/[0.08] bg-[#F5F6F8] p-6 sm:p-10">
                <motion.div
                  style={
                    prefersReducedMotion
                      ? undefined
                      : { y: lineupPcY, scale: lineupPcScale }
                  }
                  className="relative flex h-[320px] w-full max-w-[520px] items-center justify-center will-change-transform sm:h-[390px] lg:h-[430px]"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeRig.slug}
                      initial={{ opacity: 0, scale: 0.94, y: 16 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 1.03, y: -12 }}
                      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full w-full"
                    >
                      <StudioImage
                        src={activeRig.image}
                        alt={activeRig.name}
                        className="h-full w-full object-contain drop-shadow-[0_32px_52px_rgba(10,10,10,0.16)]"
                      />
                    </motion.div>
                  </AnimatePresence>
                  <div className="pointer-events-none absolute -bottom-2 h-8 w-[68%] rounded-full bg-black/15 blur-2xl" />
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SECTION 03 — INTERNAL ARCHITECTURE (Scroll X-Ray Wipe + Interactive Zones)
         =================================================================== */}
      <section
        ref={archRef}
        id="architecture"
        className="flex min-h-screen flex-col justify-center border-t border-[#0A0A0A]/[0.08] bg-gradient-to-b from-[#FAFAFA] to-[#F4F5F7] py-24 lg:py-28"
      >
        <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-center gap-10 px-6 md:px-10 lg:grid-cols-12 lg:gap-12 lg:px-12">
          {/* Left Interactive Spec Accordion */}
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E11D48]">
              03 // INTERNAL ARCHITECTURE
            </p>
            <h2 className="mt-2.5 font-sans text-[clamp(2rem,3.3vw,2.9rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0A0A0A]">
              Engineered From
              <br />
              the Inside Out
            </h2>
            <p className="mt-3 max-w-[44ch] text-[16px] leading-[1.6] text-[#27272A]">
              Select any engineering zone to inspect its thermal path, airflow
              channels, and acoustic geometry.
            </p>

            <div className="mt-6 space-y-2">
              {ARCHITECTURE_SPECS.map((spec, idx) => {
                const active = activeSpecIdx === idx;
                return (
                  <button
                    key={spec.num}
                    type="button"
                    onClick={() => setActiveSpecIdx(idx)}
                    onMouseEnter={() => setActiveSpecIdx(idx)}
                    className={`relative w-full cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? "border-[#0A0A0A]/15 bg-white shadow-[0_12px_30px_rgba(10,10,10,0.06)]"
                        : "border-transparent bg-transparent hover:border-[#0A0A0A]/[0.08] hover:bg-white/60"
                    }`}
                  >
                    {active && (
                      <span className="absolute bottom-3.5 left-0 top-3.5 w-[3px] rounded-r-full bg-[#E11D48]" />
                    )}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`font-mono text-[12px] font-bold ${
                            active ? "text-[#E11D48]" : "text-[#71717A]"
                          }`}
                        >
                          {spec.num}
                        </span>
                        <span className="text-[15px] font-semibold text-[#0A0A0A]">
                          {spec.title}
                        </span>
                      </div>
                      <span
                        className={`h-2 w-2 rounded-full transition-colors ${
                          active ? "bg-[#E11D48]" : "bg-[#0A0A0A]/15"
                        }`}
                      />
                    </div>
                    {active && (
                      <>
                        <p className="mt-2 pl-7 text-[14px] leading-relaxed text-[#27272A]">
                          {spec.desc}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2 pl-7">
                          {spec.pills.map((pill) => (
                            <span
                              key={pill}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F5F7] px-2.5 py-1 font-mono text-[11px] font-bold text-[#0A0A0A] ring-1 ring-[#0A0A0A]/10"
                            >
                              <span className="h-1 w-1 rounded-full bg-[#E11D48]" />
                              {pill}
                            </span>
                          ))}
                        </div>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Exploded Architecture Stage */}
          <div className="relative flex flex-col items-center lg:col-span-7">
            <div
              className="relative flex w-full items-center justify-center rounded-3xl border border-[#0A0A0A]/[0.08] bg-white p-4 shadow-[0_16px_40px_rgba(10,10,10,0.04)] sm:p-8"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(10,10,10,0.07) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            >
              <motion.div
                style={
                  prefersReducedMotion
                    ? undefined
                    : { y: archPcY, scale: archPcScale }
                }
                className="relative aspect-[4/3] w-full max-w-[660px] will-change-transform"
              >
                <StudioImage
                  src="/images/pc-exploded.png"
                  alt="Exploded 3D Custom PC Architecture"
                  loading="lazy"
                  className="h-full w-full object-contain drop-shadow-[0_28px_48px_rgba(10,10,10,0.14)]"
                />

                {/* Interactive Callout Markers with Leader Lines */}
                <div className="pointer-events-none absolute inset-0 z-30 hidden sm:block">
                  {ARCHITECTURE_SPECS.map((spec, idx) => {
                    const isSelected = activeSpecIdx === idx;
                    const alignLeft = idx === 0 || idx === 2;
                    return (
                      <div
                        key={spec.num}
                        className={`absolute ${spec.dotPos} -translate-x-1/2 -translate-y-1/2`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveSpecIdx(idx)}
                          aria-label={spec.title}
                          className={`pointer-events-auto relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-transform ${
                            isSelected ? "scale-110" : "hover:scale-110"
                          }`}
                        >
                          <span
                            className={`absolute h-7 w-7 rounded-full transition-colors ${
                              isSelected
                                ? "bg-[#E11D48]/25 ring-1 ring-[#E11D48]/40"
                                : "bg-white/75 shadow-sm"
                            }`}
                          />
                          <span
                            className={`relative h-3 w-3 rounded-full border-2 border-white shadow-md ${
                              isSelected ? "bg-[#E11D48]" : "bg-[#0A0A0A]"
                            }`}
                          />
                        </button>

                        {isSelected && (
                          <div
                            className={`pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center ${
                              alignLeft
                                ? "right-7 flex-row"
                                : "left-7 flex-row-reverse"
                            }`}
                          >
                            <div className="whitespace-nowrap rounded-xl border border-[#0A0A0A]/15 bg-white/95 px-3.5 py-2 shadow-[0_12px_28px_rgba(10,10,10,0.12)] backdrop-blur-md">
                              <p className="font-mono text-[10.5px] font-bold tracking-[0.04em] text-[#E11D48]">
                                {spec.num} // ACTIVE ZONE
                              </p>
                              <p className="mt-0.5 text-[13px] font-semibold text-[#0A0A0A]">
                                {spec.calloutLabel}
                              </p>
                            </div>
                            <span
                              aria-hidden="true"
                              className="h-[1.5px] w-7 bg-[#E11D48]"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SECTION 04 — SIGNATURE PREBUILDS (Staggered Reveal + Gliding Filters)
         =================================================================== */}
      <section
        id="builds"
        className="flex min-h-screen flex-col justify-center border-t border-[#0A0A0A]/[0.08] bg-white py-24 lg:py-28"
      >
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-10 px-6 md:px-10 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="flex flex-col gap-2">
              <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E11D48]">
                04 // SIGNATURE BUILDS
              </p>
              <h2 className="font-sans text-[28px] font-bold leading-[1.08] tracking-[-0.03em] text-[#0A0A0A] sm:text-[36px]">
                Curated for Peak Workloads
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#0A0A0A]/10 bg-[#FAFAFA] p-1 sm:flex-nowrap">
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveFilter(tab)}
                    className={`relative cursor-pointer whitespace-nowrap rounded-full px-3.5 py-2 text-[12px] font-medium transition-colors sm:px-4 ${
                      isActive
                        ? "text-white"
                        : "text-[#52525B] hover:text-[#0A0A0A]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="buildsFilterPill"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[#0A0A0A]"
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
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
              >
                <HardwareCard
                  slug={build.slug}
                  id={build.id}
                  name={build.name}
                  price={formatRigPriceINR(build.slug, build.basePrice)}
                  badge={build.badge}
                  flagship={build.flagship}
                  image={build.image}
                  specs={build.cardSpecs}
                  variant="vertical"
                />
              </motion.div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#0A0A0A]/12 pt-5">
            <Link
              href="/configurator"
              className="text-[14px] font-semibold text-[#0A0A0A] underline-offset-4 transition-colors hover:text-[#E11D48] hover:underline"
            >
              Want full control? Launch Blank Configurator →
            </Link>
            <Link
              href="/prebuilds"
              className="text-[14px] font-semibold text-[#18181B] underline-offset-4 transition-colors hover:text-[#0A0A0A] hover:underline"
            >
              View Full Catalog →
            </Link>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SECTION 05 — WORKSHOP TELEMETRY LAB (Self-Drawing SVG + Live Toggle)
         =================================================================== */}
      <section id="about" className="w-full">
        <div className="flex min-h-[82vh] flex-col justify-center border-t border-[#0A0A0A]/[0.08] bg-[#FAFAFA] py-24 lg:py-28">
          <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-center gap-8 px-6 md:px-10 lg:grid-cols-12 lg:px-12">
            {/* Left Column */}
            <div className="flex flex-col gap-8 lg:col-span-5">
              <div className="flex flex-col gap-3">
                <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E11D48]">
                  05 // THE WORKSHOP STANDARD
                </p>
                <h2 className="font-sans text-[30px] font-bold leading-[1.08] tracking-[-0.03em] text-[#0A0A0A] sm:text-[36px]">
                  Tested to the Limit
                  <br />
                  Before It Ships
                </h2>
                <p className="text-[16px] leading-[1.6] text-[#27272A]">
                  Every GAMERZWORKSHOP system is hand-assembled by a single lead
                  technician, load-tested for 24 continuous hours, and delivered
                  with its own signed thermal &amp; acoustic certification.
                </p>
              </div>

              <div className="flex flex-wrap items-start justify-between gap-6 border-t border-[#0A0A0A]/12 pt-6">
                <div>
                  <p className="font-sans text-[24px] font-bold tracking-[-0.02em] text-[#0A0A0A] sm:text-[28px]">
                    24H
                  </p>
                  <p className="mt-1 font-sans text-[13px] font-semibold text-[#27272A]">
                    Continuous Burn-In
                  </p>
                </div>
                <div>
                  <p className="whitespace-nowrap font-sans text-[24px] font-bold tracking-[-0.02em] text-[#0A0A0A] sm:text-[28px]">
                    {currentWorkload.noise}
                  </p>
                  <p className="mt-1 font-sans text-[13px] font-semibold text-[#27272A]">
                    Live Acoustic Reading
                  </p>
                </div>
                <div>
                  <p className="font-sans text-[24px] font-bold tracking-[-0.02em] text-[#0A0A0A] sm:text-[28px]">
                    3-YR
                  </p>
                  <p className="mt-1 font-sans text-[13px] font-semibold text-[#27272A]">
                    Zero-Downtime Warranty
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive QC Telemetry Card */}
            <div className="rounded-2xl border border-[#0A0A0A]/10 bg-white p-6 shadow-[0_16px_40px_rgba(10,10,10,0.05)] sm:p-7 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0A0A0A]/[0.08] pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E11D48]" />
                  <span className="font-mono text-[11px] font-bold text-[#0A0A0A]">
                    QC TELEMETRY // UNIT #GW-0942
                  </span>
                </div>

                {/* Interactive Workload Profile Switcher */}
                <div className="flex items-center gap-1 rounded-full border border-[#0A0A0A]/10 bg-[#FAFAFA] p-1">
                  {(Object.keys(WORKLOAD_PROFILES) as WorkloadId[]).map(
                    (id) => {
                      const active = activeWorkload === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setActiveWorkload(id)}
                          className={`relative cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] font-semibold transition-colors ${
                            active
                              ? "text-white"
                              : "text-[#52525B] hover:text-[#0A0A0A]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="workloadTabPill"
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 32,
                              }}
                              className="absolute inset-0 rounded-full bg-[#0A0A0A]"
                            />
                          )}
                          <span className="relative z-10">
                            {WORKLOAD_PROFILES[id].label}
                          </span>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* SVG Thermal Line Chart */}
              <div className="my-5 rounded-xl border border-[#0A0A0A]/12 bg-[#F8F9FA] p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[12.5px] font-medium text-[#27272A]">
                  <span>{currentWorkload.note}</span>
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0A0A0A]">
                      <span className="h-[3px] w-3.5 rounded-full bg-[#E11D48]" />
                      GPU {currentWorkload.gpuTemp}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0A0A0A]">
                      <span className="h-[3px] w-3.5 rounded-full bg-[#0A0A0A]" />
                      CPU {currentWorkload.cpuTemp}
                    </span>
                  </div>
                </div>
                <svg
                  viewBox="0 0 600 135"
                  className="h-[145px] w-full overflow-visible"
                  role="img"
                  aria-label="24-hour thermal stability telemetry chart"
                >
                  {[20, 62, 104].map((y, i) => (
                    <g key={y}>
                      <line
                        x1="40"
                        y1={y}
                        x2="594"
                        y2={y}
                        stroke="rgba(10,10,10,0.12)"
                        strokeWidth="1"
                        strokeDasharray={i === 1 ? "4 4" : undefined}
                      />
                      <text
                        x="0"
                        y={y + 4}
                        fill="#3F3F46"
                        fontSize="11"
                        fontWeight="600"
                        className="font-mono"
                      >
                        {["80°C", "60°C", "40°C"][i]}
                      </text>
                    </g>
                  ))}

                  <motion.polyline
                    key={`cpu-${activeWorkload}`}
                    initial={prefersReducedMotion ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    fill="none"
                    stroke="#0A0A0A"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={currentWorkload.cpuPoints}
                  />

                  <motion.polyline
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
                    strokeWidth="3"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={currentWorkload.gpuPoints}
                  />

                  {["00H", "06H", "12H", "18H", "24H"].map((label, idx) => (
                    <text
                      key={label}
                      x={40 + idx * 132}
                      y="128"
                      fill="#3F3F46"
                      fontSize="11"
                      fontWeight="600"
                      className="font-mono"
                    >
                      {label}
                    </text>
                  ))}
                </svg>
              </div>

              <div className="flex flex-col divide-y divide-[#0A0A0A]/12">
                <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-[14.5px]">
                  <span className="font-semibold text-[#0A0A0A]">
                    <span className="mr-2.5 font-mono text-[12px] font-bold text-[#3F3F46]">
                      01
                    </span>
                    OCCT 24-Hour Full-Load Stability
                  </span>
                  <span className="rounded-md bg-[#E11D48]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#E11D48]">
                    {currentWorkload.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-[14.5px]">
                  <span className="font-semibold text-[#0A0A0A]">
                    <span className="mr-2.5 font-mono text-[12px] font-bold text-[#3F3F46]">
                      02
                    </span>
                    Custom Braided Cable &amp; Airflow Audit
                  </span>
                  <span className="rounded-md bg-[#E4E4E7] px-2.5 py-1 font-mono text-[11px] font-bold text-[#0A0A0A]">
                    PASS · SIGNED
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-[14.5px]">
                  <span className="font-semibold text-[#0A0A0A]">
                    <span className="mr-2.5 font-mono text-[12px] font-bold text-[#3F3F46]">
                      03
                    </span>
                    Anti-Static Foam-Injected Transit Crate
                  </span>
                  <span className="rounded-md bg-[#E4E4E7] px-2.5 py-1 font-mono text-[11px] font-bold text-[#0A0A0A]">
                    INSURED · READY
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Matte-Black Architectural Footer */}
        <footer className="bg-[#0A0A0A] py-14 text-white lg:py-16">
          <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-12 px-6 md:px-10 lg:px-12">
            <div className="flex flex-col items-start justify-between gap-6 border-b border-white/15 pb-10 lg:flex-row lg:items-center xl:pr-20">
              <h2 className="font-sans text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-white sm:text-[36px]">
                Ready to spec your machine?
              </h2>
              <Link
                href="/configurator"
                className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-white px-7 text-[14px] font-bold text-[#0A0A0A] transition-transform hover:scale-[1.02]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#E11D48]" />
                Start Your Build →
              </Link>
            </div>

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
                    GAMERZWORKSHOP
                  </span>
                </div>
                <p className="max-w-[280px] text-[14px] leading-[1.6] text-[#F4F4F5]">
                  Architectural custom PCs engineered for silent, sustained
                  performance.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <h3 className="font-mono text-[12px] font-bold tracking-[0.06em] text-white">
                  SYSTEMS
                </h3>
                <Link
                  href="/configurator"
                  className="text-[14px] text-[#F4F4F5] transition-colors hover:text-white"
                >
                  Configurator
                </Link>
                <Link
                  href="/prebuilds"
                  className="text-[14px] text-[#F4F4F5] transition-colors hover:text-white"
                >
                  Studio Silence
                </Link>
                <Link
                  href="/prebuilds"
                  className="text-[14px] text-[#F4F4F5] transition-colors hover:text-white"
                >
                  Apex 4K Ultra
                </Link>
                <Link
                  href="/prebuilds"
                  className="text-[14px] text-[#F4F4F5] transition-colors hover:text-white"
                >
                  Monolith AI
                </Link>
              </div>

              <div className="flex flex-col gap-3">
                <h3 className="font-mono text-[12px] font-bold tracking-[0.06em] text-white">
                  WORKSHOP
                </h3>
                <Link
                  href="/process"
                  className="text-[14px] text-[#F4F4F5] transition-colors hover:text-white"
                >
                  Process &amp; Stress Lab
                </Link>
                <Link
                  href="/gallery"
                  className="text-[14px] text-[#F4F4F5] transition-colors hover:text-white"
                >
                  Client Gallery
                </Link>
                <Link
                  href="/about"
                  className="text-[14px] text-[#F4F4F5] transition-colors hover:text-white"
                >
                  About &amp; Reviews
                </Link>
                <Link
                  href="/support"
                  className="text-[14px] text-[#F4F4F5] transition-colors hover:text-white"
                >
                  Support &amp; Warranty
                </Link>
              </div>

              <div className="flex flex-col gap-3">
                <h3 className="font-mono text-[12px] font-bold tracking-[0.06em] text-white">
                  VISIT &amp; CONTACT
                </h3>
                <p className="text-[14px] leading-[1.6] text-[#F4F4F5]">
                  {WORKSHOP_INFO.address}
                </p>
                <a
                  href={WORKSHOP_INFO.phoneHref}
                  className="font-mono text-[14px] font-bold text-white transition-colors hover:text-[#E11D48]"
                >
                  {WORKSHOP_INFO.phoneDisplay}
                </a>
                <a
                  href={`https://wa.me/${WORKSHOP_INFO.whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[14px] text-[#F4F4F5] transition-colors hover:text-white"
                >
                  WhatsApp Concierge ↗
                </a>
                <p className="font-mono text-[12.5px] text-[#E4E4E7]">
                  {WORKSHOP_INFO.hours}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start justify-between gap-2 border-t border-white/20 pt-6 sm:flex-row sm:items-center">
              <p className="font-mono text-[12.5px] text-[#F4F4F5]">
                © 2026 GAMERZWORKSHOP. ALL RIGHTS RESERVED.
              </p>
              <p className="font-mono text-[13px] font-semibold text-white">
                <span className="font-bold text-[#E11D48]">05</span> / 05
              </p>
            </div>
          </div>
        </footer>
      </section>
    </div>
  );
}
