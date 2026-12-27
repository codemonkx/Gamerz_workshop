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
import { ArrowDown, ArrowUpRight, Check, MessageCircle } from "lucide-react";
import { WORKSHOP_INFO } from "@/lib/workshop";
import { PREBUILDS_DATA } from "@/lib/prebuilds";

type FilterCategory = "All Builds" | "4K Gaming" | "Creator" | "AI / Render";
type WorkloadId = "gaming" | "render" | "idle";

function buildPriceInquiryHref(rigName: string): string {
  const msg = encodeURIComponent(
    `Hi GAMERZWORKSHOP, I'd like the latest pricing for the ${rigName} build.`
  );
  return `https://wa.me/${WORKSHOP_INFO.whatsappNumber}?text=${msg}`;
}

// Verified directly against public/images/exploded-light.jpg (1344 x 756)
const TEARDOWN_PARTS = [
  {
    id: "mesh",
    num: "01",
    tabLabel: "Aluminum Shell",
    label: "Perforated Aluminum Shell",
    metric: "6061-T6 CNC",
    summary:
      "Bead-blasted anodized front and top panels milled for unrestricted front-to-back laminar intake.",
    pinX: 19,
    pinY: 70,
  },
  {
    id: "block",
    num: "02",
    tabLabel: "Copper Block",
    label: "Copper Cold Plate Block",
    metric: "24 dBA floor",
    summary:
      "High-density micro-fin copper loop drawing heat directly away from sustained multi-core loads.",
    pinX: 36,
    pinY: 47,
  },
  {
    id: "board",
    num: "03",
    tabLabel: "ATX & DDR5",
    label: "Creator ATX & DDR5 Array",
    metric: "128GB ready",
    summary:
      "EXPO-validated low-latency memory seated on workstation-grade VRM cooling for zero throttling.",
    pinX: 45,
    pinY: 50,
  },
  {
    id: "cables",
    num: "04",
    tabLabel: "Cable Harness",
    label: "Hand-Combed Harness",
    metric: "±0.5 mm cut",
    summary:
      "Individually sleeved paracord leads measured per chassis so airflow channels remain completely open.",
    pinX: 54,
    pinY: 50,
  },
  {
    id: "gpu",
    num: "05",
    tabLabel: "GPU Assembly",
    label: "Flagship GPU Assembly",
    metric: "62°C sustained",
    summary:
      "Triple-fan thermal shroud isolated in its own fresh-air zone for quiet 4K ray-tracing and AI inference.",
    pinX: 59,
    pinY: 29,
  },
  {
    id: "psu",
    num: "06",
    tabLabel: "Platinum PSU",
    label: "Modular Platinum Power",
    metric: "92% efficiency",
    summary:
      "ATX 3.1 transient-ready delivery with dedicated 12V-2x6 cabling and zero-RPM acoustic stop at idle.",
    pinX: 68,
    pinY: 54,
  },
] as const;

const COMPONENT_CRAFT = [
  {
    image: "/images/gpu-light.jpg",
    alt: "Triple-fan brushed aluminum graphics card with copper heatsink and red trim",
    label: "Graphics Architecture",
    title: "Sustained peak clocks without acoustic spike.",
    detail:
      "Isolated fresh-air intake feeds flagship RTX 50-series GPUs, holding under 62°C across multi-hour renders and 4K gaming.",
  },
  {
    image: "/images/cooling-light.jpg",
    alt: "Custom CNC aluminum and copper liquid cooling assembly with anodized fittings",
    label: "Liquid Thermal Loop",
    title: "Machined cooling tuned for silence.",
    detail:
      "Custom pressure-tested loops and calibrated static-pressure fan curves keep everyday workstation loads quieter than a library.",
  },
  {
    image: "/images/mobo-light.jpg",
    alt: "Matte-black workstation motherboard with brushed aluminum memory heatspreaders",
    label: "Board & Memory",
    title: "Verified silicon from the ground up.",
    detail:
      "AM5 and Threadripper creator boards paired with EXPO-tuned DDR5 kits and Gen5 NVMe storage, tested before final assembly.",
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
    power: string;
    note: string;
    gpuPath: string;
    gpuArea: string;
    cpuPath: string;
    status: string;
  }
> = {
  gaming: {
    label: "4K Gaming",
    gpuTemp: "61°C",
    cpuTemp: "56°C",
    noise: "23.8 dBA",
    power: "640 W",
    note: "Sustained 4K path-tracing soak test across 24 continuous hours",
    gpuPath:
      "M 48 152 L 116 116 L 184 106 L 252 108 L 320 104 L 388 106 L 456 103 L 524 105 L 592 103 L 656 104",
    gpuArea:
      "M 48 152 L 116 116 L 184 106 L 252 108 L 320 104 L 388 106 L 456 103 L 524 105 L 592 103 L 656 104 L 656 268 L 48 268 Z",
    cpuPath:
      "M 48 172 L 116 136 L 184 126 L 252 128 L 320 124 L 388 126 L 456 123 L 524 125 L 592 122 L 656 124",
    status: "Passed · 0 errors",
  },
  render: {
    label: "AI Render",
    gpuTemp: "67°C",
    cpuTemp: "63°C",
    noise: "26.4 dBA",
    power: "760 W",
    note: "Dual-load Blender Cycles and local LLM inference soak across 24 hours",
    gpuPath:
      "M 48 128 L 116 92 L 184 82 L 252 84 L 320 79 L 388 82 L 456 78 L 524 81 L 592 78 L 656 80",
    gpuArea:
      "M 48 128 L 116 92 L 184 82 L 252 84 L 320 79 L 388 82 L 456 78 L 524 81 L 592 78 L 656 80 L 656 268 L 48 268 Z",
    cpuPath:
      "M 48 148 L 116 110 L 184 98 L 252 100 L 320 96 L 388 98 L 456 94 L 524 97 L 592 94 L 656 96",
    status: "Passed · Zero throttle",
  },
  idle: {
    label: "Idle / Studio",
    gpuTemp: "34°C",
    cpuTemp: "31°C",
    noise: "18.2 dBA",
    power: "82 W",
    note: "Zero-RPM acoustic stop engaged for color grading and audio rooms",
    gpuPath:
      "M 48 218 L 116 214 L 184 215 L 252 213 L 320 212 L 388 213 L 456 211 L 524 213 L 592 211 L 656 212",
    gpuArea:
      "M 48 218 L 116 214 L 184 215 L 252 213 L 320 212 L 388 213 L 456 211 L 524 213 L 592 211 L 656 212 L 656 268 L 48 268 Z",
    cpuPath:
      "M 48 230 L 116 226 L 184 227 L 252 225 L 320 224 L 388 225 L 456 223 L 524 225 L 592 223 L 656 224",
    status: "Silent · Zero-RPM",
  },
};

export default function HomePage() {
  const [activePartId, setActivePartId] = useState<string>("gpu");
  const [activeRigIdx, setActiveRigIdx] = useState<number>(1);
  const [activeFilter, setActiveFilter] = useState<FilterCategory>("All Builds");
  const [activeWorkload, setActiveWorkload] = useState<WorkloadId>("gaming");
  const [mounted, setMounted] = useState(false);

  const rawReducedMotion = useReducedMotion();
  const prefersReducedMotion = mounted && Boolean(rawReducedMotion);

  useEffect(() => {
    setMounted(true);
  }, []);

  const heroRef = useRef<HTMLElement>(null);
  const teardownRef = useRef<HTMLElement>(null);

  const { scrollYProgress: pageScroll } = useScroll();
  const smoothPageScroll = useSpring(pageScroll, {
    stiffness: 160,
    damping: 30,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroImgScale = useTransform(heroScroll, [0, 1], [1, 1.06]);
  const heroImgY = useTransform(heroScroll, [0, 1], [0, 48]);

  const { scrollYProgress: teardownScroll } = useScroll({
    target: teardownRef,
    offset: ["start end", "end start"],
  });
  const teardownScale = useTransform(teardownScroll, [0, 0.5, 1], [0.97, 1.02, 0.99]);

  const activePart =
    TEARDOWN_PARTS.find((p) => p.id === activePartId) ?? TEARDOWN_PARTS[0];
  const activeRig = PREBUILDS_DATA[activeRigIdx] ?? PREBUILDS_DATA[0];
  const visibleBuilds = PREBUILDS_DATA.filter((b) =>
    b.homeCategories.includes(activeFilter)
  );
  const workload = WORKLOAD_PROFILES[activeWorkload];

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-white font-sans text-[#0A0A0B]">
      {/* Subtle 2px top scroll progress rule */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothPageScroll }}
          className="fixed left-0 right-0 top-0 z-[60] h-[2px] origin-left bg-[#DC1F3B]"
        />
      )}

      {/* =====================================================================
          1. HERO — Unobstructed Full-Bleed Studio Photograph
         ===================================================================== */}
      <section
        ref={heroRef}
        id="hero"
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#ECEEF0] pt-24 lg:h-[100svh] lg:max-h-[960px] lg:pt-28"
      >
        {/* Full-bleed panorama — PC cleanly framed on right, zero overlay cards */}
        <motion.div
          aria-hidden="true"
          style={
            prefersReducedMotion ? undefined : { scale: heroImgScale, y: heroImgY }
          }
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-studio-panorama.jpg"
            alt="GAMERZWORKSHOP custom matte-black and brushed-aluminum PC tower"
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-[78%_center] lg:object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F4F5F6] via-[#F4F5F6]/80 to-transparent lg:from-[#F2F4F6]/92 lg:via-[#F2F4F6]/38 lg:to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#ECEEF0]/90 to-transparent" />
        </motion.div>

        {/* Left Editorial Lockup — Confident Scale, Generous Breathing Room */}
        <div className="relative z-10 mx-auto my-auto w-full max-w-[1440px] px-6 py-12 md:px-10 lg:px-12">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[700px]"
          >
            <p className="mb-5 inline-flex items-center gap-2 text-[13px] font-medium text-[#3F3F46]">
              <span className="h-2 w-2 rounded-full bg-[#DC1F3B]" />
              <span>Gaya Workshop · Open 10:30 AM – 9:00 PM</span>
            </p>

            <h1 className="text-[clamp(2.8rem,4.7vw,4.35rem)] font-bold leading-[1.04] tracking-[-0.04em] text-[#0A0A0B]">
              Custom rigs, built
              <br />
              without compromise.
            </h1>

            <p className="mt-6 max-w-[42ch] text-[17.5px] leading-[1.6] text-[#27272A]">
              Hand-assembled by one lead technician, 24-hour stress tested, and
              shipped across India with full GST and insured crating.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Link
                href="/configurator"
                className="inline-flex h-12 items-center justify-center rounded-full bg-[#0A0A0B] px-7 text-[14.5px] font-semibold text-white transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0B] focus-visible:ring-offset-2"
              >
                Configure a build
              </Link>
              <Link
                href="/prebuilds"
                className="inline-flex items-center justify-center gap-1.5 border-b border-[#0A0A0B]/70 pb-1 text-[14.5px] font-semibold text-[#0A0A0B] transition-colors hover:border-[#DC1F3B] hover:text-[#DC1F3B]"
              >
                Explore prebuilds
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Clean Hairline Bottom Strip — Clear of the PC Chassis */}
        <div className="relative z-10 w-full border-t border-[#0A0A0B]/10 bg-white/65 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center md:px-10 lg:px-12">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-[13.5px] text-[#27272A]">
              <span>
                <strong className="font-semibold text-[#0A0A0B] tabular-nums">
                  24h
                </strong>{" "}
                burn-in tested
              </span>
              <span>
                <strong className="font-semibold text-[#0A0A0B] tabular-nums">
                  &lt;24 dBA
                </strong>{" "}
                acoustic floor
              </span>
              <span>
                <strong className="font-semibold text-[#0A0A0B]">3-year</strong>{" "}
                warranty
              </span>
              <span>
                <strong className="font-semibold text-[#0A0A0B]">100%</strong>{" "}
                insured transit
              </span>
            </div>

            <a
              href="#architecture"
              className="inline-flex shrink-0 items-center gap-1.5 text-[13.5px] font-semibold text-[#0A0A0B] transition-colors hover:text-[#DC1F3B]"
            >
              <span>Inspect the build</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. INTERACTIVE EXPLODED TEARDOWN — Full-Frame Single-Viewport Canvas
         ===================================================================== */}
      <section
        ref={teardownRef}
        id="architecture"
        className="flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#EEF0F5] pb-7 pt-24 lg:h-[100svh] lg:max-h-[960px] lg:pb-8 lg:pt-24"
      >
        <div className="mx-auto w-full max-w-[1440px] shrink-0 px-6 text-center md:px-10 lg:px-12">
          <h2 className="text-[clamp(1.8rem,3.1vw,2.75rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#0A0A0B]">
            Every millimeter, accounted for.
          </h2>
          <p className="mx-auto mt-2 max-w-[58ch] text-[15px] leading-[1.5] text-[#3F3F46]">
            Select any point on the teardown to inspect airflow, cooling, and
            power inside a single enclosure.
          </p>
        </div>

        {/* Flex-1 Auto-Fitted Panoramic Exploded Photograph — Fits Entirely in One Frame */}
        <motion.div
          style={prefersReducedMotion ? undefined : { scale: teardownScale }}
          className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-3 will-change-transform sm:px-8 lg:py-4"
        >
          <div className="relative aspect-[16/9] h-full max-h-full w-full max-w-full sm:w-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/exploded-light.jpg"
              alt="Exploded industrial design teardown of a GAMERZWORKSHOP custom PC"
              loading="lazy"
              decoding="async"
              style={{
                maskImage:
                  "radial-gradient(ellipse 92% 92% at 50% 50%, black 76%, transparent 100%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 92% 92% at 50% 50%, black 76%, transparent 100%)",
              }}
              className="h-full w-full object-contain"
            />

            {/* Precision-Aligned Interactive Pins */}
            {TEARDOWN_PARTS.map((part) => {
              const active = part.id === activePartId;
              return (
                <button
                  key={part.id}
                  type="button"
                  aria-label={`Inspect ${part.label}`}
                  aria-pressed={active}
                  onClick={() => setActivePartId(part.id)}
                  onMouseEnter={() => setActivePartId(part.id)}
                  style={{ left: `${part.pinX}%`, top: `${part.pinY}%` }}
                  className="group absolute z-20 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC1F3B]"
                >
                  <span
                    className={`absolute inset-0 rounded-full transition-all duration-300 ${
                      active
                        ? "scale-125 bg-[#DC1F3B]/25 ring-1 ring-[#DC1F3B]/60"
                        : "scale-75 bg-white/70 group-hover:scale-100"
                    }`}
                  />
                  <span
                    className={`relative h-3 w-3 rounded-full border-2 border-white shadow-sm transition-colors ${
                      active ? "bg-[#DC1F3B]" : "bg-[#0A0A0B]"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Compact Single-Row Selector + Active Readout Anchored Inside the Same Frame */}
        <div className="mx-auto w-full max-w-[1280px] shrink-0 px-6 md:px-10 lg:px-12">
          <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2 border-b border-[#0A0A0B]/12 lg:flex-nowrap">
            {TEARDOWN_PARTS.map((part) => {
              const active = part.id === activePartId;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setActivePartId(part.id)}
                  className={`relative shrink-0 cursor-pointer whitespace-nowrap pb-3 text-[13px] font-medium transition-colors ${
                    active
                      ? "font-semibold text-[#0A0A0B]"
                      : "text-[#52525B] hover:text-[#0A0A0B]"
                  }`}
                >
                  <span
                    className={`mr-1.5 font-mono text-[11px] tabular-nums ${
                      active ? "text-[#DC1F3B]" : "text-[#71717A]"
                    }`}
                  >
                    {part.num}
                  </span>
                  {part.tabLabel}
                  {active && (
                    <motion.span
                      layoutId="teardownUnderline"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#DC1F3B]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activePart.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-3.5 flex max-w-[900px] flex-col items-center justify-between gap-2 text-center sm:flex-row sm:gap-6 sm:text-left"
            >
              <div className="flex flex-col items-center gap-1 sm:flex-row sm:items-baseline sm:gap-3">
                <p className="shrink-0 text-[15px] font-semibold text-[#0A0A0B]">
                  {activePart.label}
                </p>
                <p className="text-[14px] leading-[1.45] text-[#3F3F46]">
                  {activePart.summary}
                </p>
              </div>
              <p className="shrink-0 font-mono text-[13px] font-semibold text-[#DC1F3B] tabular-nums">
                {activePart.metric}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* =====================================================================
          3. HARDWARE CRAFT — Pure White Gallery (Full-Frame Balanced Scale)
         ===================================================================== */}
      <section
        id="craft"
        className="flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-white pb-10 pt-24 lg:h-[100svh] lg:max-h-[960px] lg:pb-12 lg:pt-24"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-col justify-center px-6 md:px-10 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-[clamp(2.2rem,3.6vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-[#0A0A0B]">
                Built from parts that outlast the trend.
              </h2>
            </div>
            <Link
              href="/brands"
              className="inline-flex shrink-0 items-center gap-1.5 border-b border-[#0A0A0B]/35 pb-1 text-[14px] font-semibold text-[#0A0A0B] transition-colors hover:border-[#DC1F3B] hover:text-[#DC1F3B]"
            >
              Authorized partner brands
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-3 lg:gap-9">
            {COMPONENT_CRAFT.map((item, idx) => (
              <motion.article
                key={item.label}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#ECEFF2]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="shrink-0 pt-5">
                  <p className="text-[12.5px] font-semibold text-[#DC1F3B]">
                    {item.label}
                  </p>
                  <h3 className="mt-1 text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] text-[#0A0A0B] lg:text-[22px]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-[1.55] text-[#3F3F46]">
                    {item.detail}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. INTERACTIVE SYSTEMS STAGE — Full-Frame Floating Cutout
         ===================================================================== */}
      <section
        id="lineup"
        className="flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-[#F5F6F8] pb-10 pt-24 lg:h-[100svh] lg:max-h-[960px] lg:pb-10 lg:pt-24"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-6 md:px-10 lg:px-12">
          {/* Header + Clean Single-Row Underlined Selector */}
          <div className="flex shrink-0 flex-col items-start justify-between gap-5 border-b border-[#0A0A0B]/12 pb-5 lg:flex-row lg:items-end lg:pb-0">
            <h2 className="text-[clamp(2.2rem,3.6vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-[#0A0A0B] lg:pb-5">
              Pick your architecture.
            </h2>

            <div className="flex w-full gap-6 overflow-x-auto lg:w-auto lg:overflow-visible">
              {PREBUILDS_DATA.map((rig, idx) => {
                const active = idx === activeRigIdx;
                return (
                  <button
                    key={rig.slug}
                    type="button"
                    onClick={() => setActiveRigIdx(idx)}
                    className={`relative shrink-0 cursor-pointer whitespace-nowrap pb-3 text-[14px] font-medium transition-colors lg:pb-5 ${
                      active
                        ? "font-semibold text-[#0A0A0B]"
                        : "text-[#52525B] hover:text-[#0A0A0B]"
                    }`}
                  >
                    {rig.name}
                    {active && (
                      <motion.span
                        layoutId="systemsActiveLine"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#0A0A0B]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid min-h-0 flex-1 grid-cols-1 items-center gap-10 lg:mt-8 lg:grid-cols-12 lg:gap-14">
            {/* Left Clean Editorial Specs */}
            <div className="lg:col-span-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeRig.slug}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="font-mono text-[12.5px] font-semibold text-[#DC1F3B]">
                    {activeRig.id}
                  </p>
                  <h3 className="mt-2.5 text-[clamp(2rem,3vw,2.9rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0A0A0B]">
                    {activeRig.name}
                  </h3>
                  <p className="mt-3.5 max-w-[42ch] text-[16px] leading-[1.6] text-[#3F3F46]">
                    {activeRig.tagline}
                  </p>

                  {/* Hairline Spec Ledger */}
                  <dl className="mt-7 divide-y divide-[#0A0A0B]/10 border-y border-[#0A0A0B]/10">
                    {activeRig.cardSpecs.map((spec, i) => (
                      <div
                        key={spec}
                        className="flex items-center justify-between gap-4 py-3.5 text-[14.5px]"
                      >
                        <dt className="text-[#52525B]">
                          {i === 0 ? "Compute" : "Memory & cooling"}
                        </dt>
                        <dd className="text-right font-semibold text-[#0A0A0B]">
                          {spec}
                        </dd>
                      </div>
                    ))}
                    <div className="flex items-center justify-between gap-4 py-3.5 text-[14.5px]">
                      <dt className="text-[#52525B]">Acoustics / thermal</dt>
                      <dd className="font-semibold text-[#0A0A0B] tabular-nums">
                        {activeRig.acousticDba} dBA · {activeRig.peakTempC}°C
                        peak
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3.5 text-[14.5px]">
                      <dt className="text-[#52525B]">Power envelope</dt>
                      <dd className="font-semibold text-[#0A0A0B] tabular-nums">
                        {activeRig.powerDrawW}W sustained
                      </dd>
                    </div>
                  </dl>

                  {/* Dynamic Pricing Notice & Actions */}
                  <div className="mt-8 flex flex-wrap items-end justify-between gap-5">
                    <div>
                      <p className="text-[12px] font-medium text-[#52525B]">
                        Prices may vary with market rates
                      </p>
                      <a
                        href={buildPriceInquiryHref(activeRig.name)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-0.5 inline-flex items-center gap-1.5 text-[20px] font-bold leading-tight tracking-[-0.02em] text-[#0A0A0B] transition-colors hover:text-[#DC1F3B]"
                      >
                        Contact for latest price
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <Link
                        href={`/prebuilds/${activeRig.slug}`}
                        className="inline-flex h-12 items-center justify-center rounded-full bg-[#0A0A0B] px-7 text-[14px] font-semibold text-white transition-transform hover:scale-[1.02]"
                      >
                        Inspect build
                      </Link>
                      <Link
                        href="/configurator"
                        className="inline-flex items-center justify-center border-b border-[#0A0A0B]/40 pb-1 text-[14px] font-semibold text-[#0A0A0B] transition-colors hover:border-[#DC1F3B] hover:text-[#DC1F3B]"
                      >
                        Customize
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Frameless Floating Cutout — Fills Full Vertical Height */}
            <div className="relative flex h-[360px] min-h-0 items-center justify-center sm:h-[440px] lg:col-span-7 lg:h-full lg:max-h-[68vh]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-12 bottom-3 h-12 rounded-full bg-black/15 blur-3xl"
              />
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeRig.slug}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, scale: 0.94, y: 14 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.03, y: -10 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex h-full w-full items-center justify-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeRig.image}
                    alt={activeRig.name}
                    loading="lazy"
                    decoding="async"
                    className="max-h-full w-full object-contain drop-shadow-[0_32px_50px_rgba(10,10,11,0.2)]"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. FULL LINEUP — Full-Frame 4-Tile Studio Grid on Pure White
         ===================================================================== */}
      <section
        id="builds"
        className="flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-white pb-10 pt-24 lg:h-[100svh] lg:max-h-[960px] lg:pb-10 lg:pt-24"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-6 md:px-10 lg:px-12">
          <div className="flex shrink-0 flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <h2 className="text-[clamp(2.2rem,3.6vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-[#0A0A0B]">
                Signature lineup.
              </h2>
              <p className="mt-2 text-[15.5px] text-[#3F3F46]">
                Four proven architectures, ready to customize down to the cable.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#F1F3F5] p-1">
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveFilter(tab)}
                    className={`relative cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-[#3F3F46] hover:text-[#0A0A0B]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="lineupFilterPill"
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

          <div className="mt-7 grid min-h-0 flex-1 grid-cols-1 gap-x-7 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {visibleBuilds.map((build) => (
              <Link
                key={build.slug}
                href={`/prebuilds/${build.slug}`}
                prefetch={true}
                className="group flex h-full min-h-0 flex-col"
              >
                <div className="relative flex h-[280px] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#F3F4F6] p-6 transition-colors duration-300 group-hover:bg-[#EAECEF] lg:h-auto lg:flex-1 lg:min-h-0">
                  {build.flagship && (
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-[#DC1F3B] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      Flagship
                    </span>
                  )}
                  <span className="absolute right-3.5 top-3.5 font-mono text-[11px] font-medium text-[#3F3F46]">
                    {build.acousticDba} dBA
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={build.image}
                    alt={build.name}
                    loading="lazy"
                    decoding="async"
                    style={{ viewTransitionName: `pc-hero-${build.slug}` }}
                    className="h-full max-h-[86%] w-full object-contain drop-shadow-[0_22px_30px_rgba(10,10,11,0.18)]"
                  />
                </div>

                <div className="mt-4 flex shrink-0 flex-col justify-between">
                  <div>
                    <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-[#0A0A0B] transition-colors group-hover:text-[#DC1F3B]">
                      {build.name}
                    </h3>
                    <p className="mt-1 text-[13.5px] leading-[1.45] text-[#52525B]">
                      {build.cardSpecs[0]}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#0A0A0B]/10 pt-3">
                    <span className="text-[13.5px] font-semibold text-[#3F3F46]">
                      Contact for price
                    </span>
                    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0A0A0B]">
                      Configure
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-7 flex shrink-0 flex-wrap items-center justify-between gap-4 border-t border-[#0A0A0B]/10 pt-4">
            <p className="text-[14px] text-[#3F3F46]">
              Every build ships with full GST invoice, 3-year warranty, and
              insured pan-India delivery.
            </p>
            <div className="flex items-center gap-5">
              <Link
                href="/configurator"
                className="text-[14px] font-semibold text-[#0A0A0B] underline-offset-4 hover:text-[#DC1F3B] hover:underline"
              >
                Launch blank configurator
              </Link>
              <Link
                href="/prebuilds"
                className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#0A0A0B] underline-offset-4 hover:text-[#DC1F3B] hover:underline"
              >
                View all prebuilds
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. THE WORKSHOP — Full-Frame Craft Story
         ===================================================================== */}
      <section
        id="workshop"
        className="flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-[#F5F6F8] pb-10 pt-24 lg:h-[100svh] lg:max-h-[960px] lg:pb-12 lg:pt-24"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 items-center px-6 md:px-10 lg:px-12">
          <div className="grid h-full max-h-[76vh] w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="h-full overflow-hidden rounded-2xl bg-[#E4E7EB] lg:col-span-7">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/workshop-bench.png"
                alt="GAMERZWORKSHOP assembly bench with custom anodized PC chassis and sleeved cables"
                loading="lazy"
                decoding="async"
                className="aspect-[3/2] h-full w-full object-cover lg:aspect-auto"
              />
            </div>

            <div className="flex flex-col justify-between lg:col-span-5 lg:py-4">
              <div>
                <p className="text-[13px] font-semibold text-[#DC1F3B]">
                  Gaya, Bihar · Single-Technician Studio
                </p>
                <h2 className="mt-3 text-[clamp(2.1rem,3.5vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0A0A0B]">
                  One bench. One pair of hands. Zero assembly line.
                </h2>
                <p className="mt-5 text-[16px] leading-[1.6] text-[#3F3F46]">
                  Every build begins with individual part inspection and ends
                  with hand-combed cabling, BIOS memory tuning, and a signed
                  24-hour thermal sheet before it leaves our studio.
                </p>

                <div className="mt-8 grid grid-cols-2 gap-6 border-y border-[#0A0A0B]/12 py-6">
                  <div>
                    <p className="text-[26px] font-bold text-[#0A0A0B] tabular-nums">
                      4.9 ★
                    </p>
                    <p className="text-[13.5px] text-[#52525B]">
                      71+ Google reviews
                    </p>
                  </div>
                  <div>
                    <p className="text-[26px] font-bold text-[#0A0A0B] tabular-nums">
                      6–8h
                    </p>
                    <p className="text-[13.5px] text-[#52525B]">
                      Hand assembly per rig
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <p className="text-[13.5px] leading-[1.55] text-[#52525B]">
                  {WORKSHOP_INFO.address}
                  <br />
                  {WORKSHOP_INFO.hours}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <Link
                    href="/process"
                    className="inline-flex h-12 items-center justify-center rounded-full bg-[#0A0A0B] px-7 text-[14px] font-semibold text-white transition-transform hover:scale-[1.02]"
                  >
                    See our process
                  </Link>
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-1.5 border-b border-[#0A0A0B]/35 pb-0.5 text-[14px] font-semibold text-[#0A0A0B] transition-colors hover:border-[#DC1F3B] hover:text-[#DC1F3B]"
                  >
                    Visit the workshop
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. 24-HOUR TELEMETRY LAB — Full-Frame Pure White Showcase
         ===================================================================== */}
      <section
        id="telemetry"
        className="flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-white pb-10 pt-24 lg:h-[100svh] lg:max-h-[960px] lg:pb-12 lg:pt-24"
      >
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-6 md:px-10 lg:px-12">
          <div className="flex shrink-0 flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <h2 className="text-[clamp(2.2rem,3.6vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.035em] text-[#0A0A0B]">
                24 hours under full load.
              </h2>
              <p className="mt-2.5 max-w-[56ch] text-[16px] leading-[1.55] text-[#3F3F46]">
                {workload.note}
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-full bg-[#F1F3F5] p-1">
              {(Object.keys(WORKLOAD_PROFILES) as WorkloadId[]).map((id) => {
                const active = activeWorkload === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveWorkload(id)}
                    className={`relative cursor-pointer rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
                      active
                        ? "text-white"
                        : "text-[#3F3F46] hover:text-[#0A0A0B]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="telemetryTabPill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-0 rounded-full bg-[#0A0A0B]"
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

          {/* Full-Height Chart + Right Metrics */}
          <div className="mt-8 grid min-h-0 flex-1 grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-between rounded-2xl bg-[#F5F6F8] p-6 sm:p-8 lg:col-span-8">
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-4">
                <span className="font-mono text-[12.5px] font-semibold text-[#52525B]">
                  Unit #GW-0942 · Continuous Thermal Log
                </span>
                <div className="flex items-center gap-5 text-[13.5px] font-semibold text-[#0A0A0B]">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-[3px] w-4 rounded-full bg-[#DC1F3B]" />
                    GPU {workload.gpuTemp}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-[3px] w-4 rounded-full bg-[#0A0A0B]" />
                    CPU {workload.cpuTemp}
                  </span>
                </div>
              </div>

              <svg
                viewBox="0 0 680 310"
                className="mt-6 min-h-[260px] w-full flex-1 overflow-visible"
                preserveAspectRatio="xMidYMid meet"
                role="img"
                aria-label="24-hour thermal stability telemetry chart"
              >
                <defs>
                  <linearGradient
                    id="studioGpuFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#DC1F3B" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#DC1F3B" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {[28, 88, 148, 208, 268].map((y, i) => (
                  <g key={y}>
                    <line
                      x1="48"
                      y1={y}
                      x2="656"
                      y2={y}
                      stroke="rgba(10,10,11,0.10)"
                      strokeWidth="1"
                      strokeDasharray={i === 2 ? "4 4" : undefined}
                    />
                    <text
                      x="0"
                      y={y + 4}
                      fill="#3F3F46"
                      fontSize="12"
                      fontWeight="500"
                      className="font-mono"
                    >
                      {["80°C", "65°C", "50°C", "35°C", "20°C"][i]}
                    </text>
                  </g>
                ))}

                <motion.path
                  key={`area-${activeWorkload}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35 }}
                  d={workload.gpuArea}
                  fill="url(#studioGpuFill)"
                />

                <motion.path
                  key={`cpu-${activeWorkload}`}
                  initial={prefersReducedMotion ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  fill="none"
                  stroke="#0A0A0B"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d={workload.cpuPath}
                />

                <motion.path
                  key={`gpu-${activeWorkload}`}
                  initial={prefersReducedMotion ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  fill="none"
                  stroke="#DC1F3B"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d={workload.gpuPath}
                />

                {["00h", "06h", "12h", "18h", "24h"].map((label, idx) => (
                  <text
                    key={label}
                    x={48 + idx * 146}
                    y="296"
                    fill="#3F3F46"
                    fontSize="12"
                    fontWeight="500"
                    className="font-mono"
                  >
                    {label}
                  </text>
                ))}
              </svg>
            </div>

            <div className="flex flex-col justify-between rounded-2xl bg-[#F5F6F8] p-6 sm:p-8 lg:col-span-4">
              <div>
                <p className="font-mono text-[12px] font-semibold text-[#DC1F3B]">
                  Live certification readout
                </p>
                <div className="mt-6 grid grid-cols-2 gap-6 border-b border-[#0A0A0B]/12 pb-6">
                  <div>
                    <p className="text-[32px] font-bold tracking-[-0.025em] text-[#0A0A0B] tabular-nums">
                      {workload.noise}
                    </p>
                    <p className="mt-1 text-[13.5px] text-[#52525B]">
                      Acoustic level
                    </p>
                  </div>
                  <div>
                    <p className="text-[32px] font-bold tracking-[-0.025em] text-[#0A0A0B] tabular-nums">
                      {workload.power}
                    </p>
                    <p className="mt-1 text-[13.5px] text-[#52525B]">
                      Sustained draw
                    </p>
                  </div>
                </div>

                <ul className="mt-6 space-y-5">
                  <li className="flex items-start gap-3 text-[15px] text-[#0A0A0B]">
                    <Check className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#DC1F3B]" />
                    <span>
                      <strong>OCCT stability:</strong> {workload.status}
                    </span>
                  </li>
                  <li className="flex items-start gap-3 text-[15px] text-[#0A0A0B]">
                    <Check className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#DC1F3B]" />
                    <span>
                      <strong>BIOS &amp; memory tuning:</strong> EXPO &amp; fan
                      curves calibrated
                    </span>
                  </li>
                  <li className="flex items-start gap-3 text-[15px] text-[#0A0A0B]">
                    <Check className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#DC1F3B]" />
                    <span>
                      <strong>Cable &amp; airflow sign-off</strong> included
                    </span>
                  </li>
                  <li className="flex items-start gap-3 text-[15px] text-[#0A0A0B]">
                    <Check className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#DC1F3B]" />
                    <span>
                      <strong>Ambient baseline:</strong> 24°C controlled test
                      room
                    </span>
                  </li>
                  <li className="flex items-start gap-3 text-[15px] text-[#0A0A0B]">
                    <Check className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#DC1F3B]" />
                    <span>
                      <strong>Foam-injected insured crate</strong> pan-India
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 border-t border-[#0A0A0B]/12 pt-5">
                <Link
                  href="/benchmarks"
                  className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0A0A0B] hover:text-[#DC1F3B]"
                >
                  Explore full benchmark lab
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. CALM ARCHITECTURAL FOOTER — Crisp High-Contrast Closure
         ===================================================================== */}
      <footer className="bg-[#0A0A0B] py-20 text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-14 px-6 md:px-10 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-white/15 pb-12 lg:flex-row lg:items-center">
            <h2 className="text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
              Ready to spec your machine?
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/configurator"
                className="inline-flex h-12 items-center justify-center rounded-full bg-white px-7 text-[14.5px] font-semibold text-[#0A0A0B] transition-transform hover:scale-[1.02]"
              >
                Start your build
              </Link>
              <a
                href={`https://wa.me/${WORKSHOP_INFO.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-6 text-[14px] font-medium text-white transition-colors hover:border-white hover:bg-white/10"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp workshop
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
            <div className="col-span-2 flex flex-col gap-4 md:col-span-1">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/gw-logo.png"
                  alt="GAMERZWORKSHOP"
                  className="h-8 w-8 object-contain"
                />
                <span className="text-[16px] font-bold tracking-[0.04em] text-white">
                  GAMERZWORKSHOP
                </span>
              </div>
              <p className="max-w-[260px] text-[14.5px] leading-[1.6] text-[#D4D4D8]">
                Hand-built custom PCs engineered in Gaya, Bihar for quiet,
                sustained flagship performance.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="text-[13px] font-semibold text-white">Systems</h3>
              <Link
                href="/configurator"
                className="text-[14.5px] text-[#E4E4E7] hover:text-white"
              >
                Custom Configurator
              </Link>
              <Link
                href="/prebuilds/gw-01-studio"
                className="text-[14.5px] text-[#E4E4E7] hover:text-white"
              >
                Studio Silence
              </Link>
              <Link
                href="/prebuilds/gw-02-apex"
                className="text-[14.5px] text-[#E4E4E7] hover:text-white"
              >
                Apex 4K Ultra
              </Link>
              <Link
                href="/prebuilds/gw-03-monolith"
                className="text-[14.5px] text-[#E4E4E7] hover:text-white"
              >
                Monolith AI
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="text-[13px] font-semibold text-white">Workshop</h3>
              <Link
                href="/process"
                className="text-[14.5px] text-[#E4E4E7] hover:text-white"
              >
                Process &amp; Stress Lab
              </Link>
              <Link
                href="/gallery"
                className="text-[14.5px] text-[#E4E4E7] hover:text-white"
              >
                Client Gallery
              </Link>
              <Link
                href="/about"
                className="text-[14.5px] text-[#E4E4E7] hover:text-white"
              >
                About &amp; Reviews
              </Link>
              <Link
                href="/support"
                className="text-[14.5px] text-[#E4E4E7] hover:text-white"
              >
                Support &amp; Warranty
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="text-[13px] font-semibold text-white">
                Visit &amp; Contact
              </h3>
              <p className="text-[14.5px] leading-[1.6] text-[#E4E4E7]">
                {WORKSHOP_INFO.address}
              </p>
              <a
                href={WORKSHOP_INFO.phoneHref}
                className="font-mono text-[14.5px] font-semibold text-white hover:text-[#DC1F3B]"
              >
                {WORKSHOP_INFO.phoneDisplay}
              </a>
              <p className="text-[13.5px] leading-[1.55] text-[#D4D4D8]">
                {WORKSHOP_INFO.hours}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-7 sm:flex-row sm:items-center">
            <p className="text-[13.5px] text-[#D4D4D8]">
              © 2026 GAMERZWORKSHOP. All rights reserved.
            </p>
            <p className="text-[13.5px] font-medium text-[#E4E4E7]">
              {WORKSHOP_INFO.ratingSummary}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
