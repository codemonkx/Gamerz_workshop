"use client";

import { notFound, useParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "framer-motion";
import { CheckCircle2, Download, ExternalLink, X } from "lucide-react";
import { getPrebuildBySlug } from "@/lib/prebuilds";
import { WORKSHOP_INFO } from "@/lib/workshop";
import { Link } from "next-view-transitions";

export default function PrebuildDetailPage() {
  const params = useParams<{ slug: string }>();
  const model = getPrebuildBySlug(params?.slug ?? "");

  const [viewMode, setViewMode] = useState<"studio" | "exploded">("studio");
  const [benchRes, setBenchRes] = useState<"1440p" | "4k" | "4k_dlss">("4k");
  const [selectedUpgrades, setSelectedUpgrades] = useState<
    Record<string, number>
  >({});

  // Surgical Red X-Ray Laser Scan state & motion values
  const scanAnimRef = useRef<ReturnType<typeof animate> | null>(null);
  const scanProgress = useMotionValue(0);
  const [scanPctText, setScanPctText] = useState(0);
  const [laserVisible, setLaserVisible] = useState(false);

  useMotionValueEvent(scanProgress, "change", (latest) => {
    const rounded = Math.round(latest);
    setScanPctText(rounded);
    setLaserVisible(latest > 0.5 && latest < 99.5);
  });

  const rightInset = useTransform(scanProgress, (v) => 100 - v);
  const explodedClipPath = useMotionTemplate`inset(0 ${rightInset}% 0 0)`;
  const laserLeft = useMotionTemplate`${scanProgress}%`;

  const handleSelectView = (mode: "studio" | "exploded") => {
    scanAnimRef.current?.stop();
    setViewMode(mode);
    scanAnimRef.current = animate(scanProgress, mode === "exploded" ? 100 : 0, {
      duration: 0.85,
      ease: [0.22, 1, 0.36, 1],
    });
  };

  // Workshop Quote / Reserve Modal
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [notes, setNotes] = useState("");
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  if (!model) {
    notFound();
  }

  const { totalPrice, totalWatts, liveSpecs } = useMemo(() => {
    let deltaSum = 0;
    let wattDeltaSum = 0;
    const updatedSpecs = [...model.specs8];

    for (const group of model.upgrades) {
      const chosenIdx = selectedUpgrades[group.key] ?? 0;
      const opt = group.options[chosenIdx] ?? group.options[0];
      if (opt) {
        deltaSum += opt.delta;
        wattDeltaSum += opt.wattDelta ?? 0;
        if (updatedSpecs[group.slotIndex]) {
          updatedSpecs[group.slotIndex] = {
            ...updatedSpecs[group.slotIndex],
            part: opt.name,
            detail: opt.detail,
          };
        }
      }
    }

    return {
      totalPrice: model.basePrice + deltaSum,
      totalWatts: model.powerDrawW + wattDeltaSum,
      liveSpecs: updatedSpecs,
    };
  }, [model, selectedUpgrades]);

  const handleDownloadSpecPdf = async () => {
    const { jsPDF } = await import("jspdf");
    const autoTable = (await import("jspdf-autotable")).default;

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFillColor(14, 15, 18);
    doc.rect(0, 0, pageWidth, 88, "F");
    doc.setFillColor(230, 0, 0);
    doc.rect(0, 88, pageWidth, 3, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text(`GAMERZWORKSHOP // ${model.name}`, 40, 40);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(212, 212, 216);
    doc.text(
      `${model.id}  |  CONFIGURED TOTAL: $${totalPrice.toLocaleString()}  |  ${totalWatts}W`,
      40,
      58
    );
    doc.setFontSize(8);
    doc.setTextColor(161, 161, 170);
    doc.text(
      `${WORKSHOP_INFO.shortAddress}  |  ${WORKSHOP_INFO.phoneDisplay}  |  ${WORKSHOP_INFO.domain}`,
      40,
      74
    );

    autoTable(doc, {
      startY: 112,
      head: [["SLOT", "COMPONENT", "SPECIFICATION"]],
      body: liveSpecs.map((s) => [s.slot, s.part, s.detail]),
      theme: "grid",
      headStyles: {
        fillColor: [14, 15, 18],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8.5,
      },
      styles: { fontSize: 8.5, textColor: [14, 15, 18], cellPadding: 8 },
    });

    const finalY =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ((doc as any).lastAutoTable?.finalY as number | undefined) ?? 420;
    doc.setFont("courier", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(14, 15, 18);
    doc.text(
      `${WORKSHOP_INFO.name}  |  ${WORKSHOP_INFO.shortAddress}  |  ${WORKSHOP_INFO.phoneDisplay}  |  ${WORKSHOP_INFO.domain}`,
      40,
      finalY + 28
    );

    doc.save(`${model.slug}-spec-sheet.pdf`);
  };

  const buildWhatsAppUrl = () => {
    const lines = [
      `*${WORKSHOP_INFO.name} — ${model.name} Reservation*`,
      `Name: ${clientName || "Customer"}`,
      `Contact: ${clientContact || "N/A"}`,
      `Configured Total: $${totalPrice.toLocaleString()} (${totalWatts}W est.)`,
      "",
      "*Selected Configuration:*",
      ...liveSpecs.map((s) => `• ${s.label}: ${s.part}`),
      ...(notes.trim() ? ["", `Notes: ${notes.trim()}`] : []),
    ];
    return `https://wa.me/${WORKSHOP_INFO.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  const gpuName = liveSpecs[1]?.part ?? "RTX 5080";
  const cpuName = liveSpecs[2]?.part ?? "Ryzen 9";
  const coolingName = liveSpecs[4]?.part ?? "";

  const effectiveTempC = coolingName.toLowerCase().includes("hardline")
    ? Math.max(48, model.peakTempC - 5)
    : model.peakTempC;

  const benchmarkRows = useMemo(() => {
    const gpuLower = gpuName.toLowerCase();
    const cpuLower = cpuName.toLowerCase();

    const gpuMult = gpuLower.includes("dual") || gpuLower.includes("6000")
      ? 1.32
      : gpuLower.includes("5090")
        ? 1.24
        : gpuLower.includes("5070")
          ? 0.84
          : 1.0;

    const cpuMult =
      cpuLower.includes("9950x3d") || cpuLower.includes("9800x3d")
        ? 1.06
        : cpuLower.includes("9700x")
          ? 0.94
          : 1.0;

    const resMult =
      benchRes === "1440p" ? 1.42 : benchRes === "4k_dlss" ? 1.68 : 1.0;

    const titles = [
      { title: "Cyberpunk 2077 (RT Ultra)", base4k: 72, lowRatio: 0.78, cpuWeight: 0.3 },
      { title: "Black Myth: Wukong (Cinematic)", base4k: 68, lowRatio: 0.76, cpuWeight: 0.25 },
      { title: "Alan Wake 2 (High RT)", base4k: 64, lowRatio: 0.79, cpuWeight: 0.25 },
      { title: "Forza Horizon / Racing (Max)", base4k: 138, lowRatio: 0.84, cpuWeight: 0.4 },
      { title: "Counter-Strike 2 (Competitive)", base4k: 285, lowRatio: 0.75, cpuWeight: 0.85 },
    ];

    const computed = titles.map((t) => {
      const cpuFactor = 1 + (cpuMult - 1) * (0.5 + t.cpuWeight);
      const avgFps = Math.round(t.base4k * gpuMult * cpuFactor * resMult);
      const low1Fps = Math.round(avgFps * t.lowRatio);
      return { ...t, avgFps, low1Fps };
    });

    const maxFps = Math.max(...computed.map((c) => c.avgFps), 1);
    return computed.map((c) => ({
      ...c,
      avgPct: Math.min(100, Math.round((c.avgFps / maxFps) * 100)),
      lowPct: Math.min(100, Math.round((c.low1Fps / maxFps) * 100)),
    }));
  }, [gpuName, cpuName, benchRes]);

  return (
    <div className="min-h-screen bg-white pb-24 text-[#0E0F12]">
      {/* 1. STUDIO CYCLORAMA SPLIT HERO */}
      <section
        id="overview"
        className="bg-gradient-to-b from-[#F2F4F7] via-[#FFFFFF] to-[#F5F5F7] pb-16 pt-28 lg:pt-32"
      >
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:px-12">
          {/* Left Column — Editorial Pitch, Key Specs & Direct CTAs */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: 0.06,
                  delayChildren: 0.18,
                },
              },
            }}
          >
            {/* Top Breadcrumb Row */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 22 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              className="flex flex-wrap items-center gap-3"
            >
              <Link
                href="/prebuilds"
                className="text-[12px] font-medium text-[#52525B] transition-colors hover:text-[#0E0F12]"
              >
                ← All Prebuilds
              </Link>
              <span className="h-1 w-1 rounded-full bg-[#E60000]" />
              <span className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#E60000]">
                {model.id}
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={{
                hidden: { opacity: 0, y: 22 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              className="font-display mt-4 text-[48px] font-extrabold leading-[0.95] tracking-tight text-[#0E0F12] sm:text-[56px] lg:text-[64px]"
            >
              {model.name}
            </motion.h1>

            {/* Tagline */}
            <motion.p
              variants={{
                hidden: { opacity: 0, y: 22 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              className="mt-4 max-w-lg text-[16px] leading-relaxed text-[#52525B]"
            >
              {model.tagline}
            </motion.p>

            {/* 3-Column Key Hardware Strip */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 22 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              className="mt-8 grid grid-cols-1 gap-4 border-y border-[#0E0F12]/10 py-5 sm:grid-cols-3"
            >
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
                  GRAPHICS
                </p>
                <p className="mt-1 text-[13px] font-semibold text-[#0E0F12]">
                  {liveSpecs[1]?.part ?? "Flagship GPU"}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
                  PROCESSOR
                </p>
                <p className="mt-1 text-[13px] font-semibold text-[#0E0F12]">
                  {liveSpecs[2]?.part ?? "Flagship CPU"}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
                  ACOUSTICS
                </p>
                <p className="mt-1 text-[13px] font-semibold text-[#0E0F12]">
                  {model.acousticDba} dBA · {model.peakTempC}°C
                </p>
              </div>
            </motion.div>

            {/* Price & Action Row */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 22 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <div className="mr-2">
                <p className="font-display text-[28px] font-extrabold leading-none text-[#0E0F12]">
                  From ${model.basePrice.toLocaleString()}
                </p>
                <p className="mt-1 font-mono text-[11px] text-[#52525B]">
                  Ships in 5–7 Days
                </p>
              </div>

              <a
                href="#configure"
                className="inline-flex items-center gap-2 rounded-full bg-[#0E0F12] px-7 py-3.5 text-[14px] font-semibold text-white transition-transform hover:scale-[1.02]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                Configure &amp; Customize ↓
              </a>

              <a
                href="#specs"
                className="inline-flex items-center rounded-full border border-[#0E0F12]/20 px-6 py-3.5 text-sm font-medium text-[#0E0F12] transition-colors hover:border-[#0E0F12]"
              >
                Full Tech Specs
              </a>
            </motion.div>
          </motion.div>

          {/* Right Column — Heroic Studio PC Stage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              duration: 0.65,
              delay: 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative flex min-h-[460px] flex-col items-center justify-center overflow-hidden rounded-[32px] border border-[#0E0F12]/8 bg-white/70 p-8 backdrop-blur-sm lg:min-h-[540px] lg:p-12"
          >
            {/* Subtle Backdrop Watermark */}
            <span
              aria-hidden="true"
              className="font-display pointer-events-none absolute select-none whitespace-nowrap text-[110px] font-extrabold leading-none text-[#0E0F12]/[0.04] xl:text-[140px]"
            >
              {model.id.split(" ")[0]}
            </span>

            {/* Top-Right Status Pill */}
            <div className="pointer-events-none absolute right-5 top-5 z-20 flex items-center gap-2 rounded-full border border-[#0E0F12]/10 bg-white/90 px-3.5 py-1.5 font-mono text-[10px] font-bold text-[#0E0F12]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E60000]" />
              24H BURN-IN CERTIFIED
            </div>

            {/* Layered X-Ray Stage (Button-Triggered Laser Sweep) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.7,
                delay: 0.25,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10 flex h-[420px] w-full select-none items-center justify-center"
            >
              {/* Bottom Layer: Assembled Studio PC */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={model.image}
                alt={model.name}
                draggable={false}
                style={{ viewTransitionName: `pc-hero-${model.slug}` }}
                className="pointer-events-none max-h-[380px] w-auto object-contain drop-shadow-[0_32px_48px_rgba(14,15,18,0.18)] lg:max-h-[410px]"
              />

              {/* Top Layer (Masked): Exploded Architecture + CAD Blueprint Dot Grid */}
              <motion.div
                style={{ clipPath: explodedClipPath }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-[24px] bg-[#F8F9FA]/85"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[24px]"
                  style={{
                    backgroundImage:
                      "radial-gradient(rgba(14, 15, 18, 0.14) 1px, transparent 1px)",
                    backgroundSize: "20px 20px",
                  }}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/pc-exploded.png"
                  alt={`${model.name} exploded architecture`}
                  draggable={false}
                  className="relative z-10 max-h-[380px] w-auto object-contain drop-shadow-[0_32px_48px_rgba(14,15,18,0.18)] lg:max-h-[410px]"
                />
              </motion.div>

              {/* Surgical Red Laser Beam */}
              <motion.div
                style={{ left: laserLeft }}
                className={`pointer-events-none absolute inset-y-0 z-30 -translate-x-1/2 transition-opacity duration-200 ${
                  laserVisible ? "opacity-100" : "opacity-0"
                }`}
              >
                {/* 48px trailing scan glow */}
                <div className="absolute inset-y-0 right-[1px] w-12 bg-gradient-to-l from-[#E60000]/15 to-transparent" />
                {/* 2px laser core */}
                <div className="h-full w-[2px] bg-[#E60000] shadow-[0_0_16px_rgba(230,0,0,0.85)]" />
                {/* Live telemetry tag */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#0E0F12] px-2 py-0.5 font-mono text-[9px] text-white shadow-sm">
                  SCAN // {scanPctText}%
                </div>
              </motion.div>
            </motion.div>

            {/* Bottom-Center View Switcher */}
            <div className="relative z-10 mt-6 flex items-center gap-1 rounded-full border border-[#0E0F12]/10 bg-white/90 p-1 shadow-sm">
              {(
                [
                  { id: "studio", label: "Studio View" },
                  { id: "exploded", label: "Exploded Architecture" },
                ] as const
              ).map((tab) => {
                const active = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectView(tab.id)}
                    className={`relative cursor-pointer rounded-full px-4 py-1.5 text-[11px] font-medium transition-colors ${
                      active
                        ? "text-white"
                        : "text-[#52525B] hover:text-[#0E0F12]"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="heroViewPill"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[#0E0F12]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. SECTION 2 — GAMING PERFORMANCE & 24-HOUR STRESS TEST LAB */}
      <section id="highlights" className="bg-[#F5F5F7] py-20">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          {/* Header & Resolution Switcher */}
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#E60000]">
                LAB TELEMETRY // VERIFIED BENCHMARKS
              </p>
              <h2 className="font-display mt-2 text-[32px] font-extrabold tracking-[-0.02em] text-[#0E0F12] sm:text-[40px]">
                BENCHMARKED TO THE LIMIT.
              </h2>
            </div>

            <div className="flex items-center gap-1 rounded-full border border-[#0E0F12]/10 bg-white p-1 shadow-sm">
              {(
                [
                  { id: "1440p", label: "1440p Ultra" },
                  { id: "4k", label: "4K Ultra" },
                  { id: "4k_dlss", label: "4K + DLSS 4" },
                ] as const
              ).map((res) => {
                const active = benchRes === res.id;
                return (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => setBenchRes(res.id)}
                    className={`relative cursor-pointer rounded-full px-4 py-2 text-[12px] font-medium transition-colors ${
                      active
                        ? "text-white"
                        : "text-[#52525B] hover:text-[#0E0F12]"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="benchResPill"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-full bg-[#0E0F12]"
                      />
                    )}
                    <span className="relative z-10">{res.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Two-Column Lab Grid */}
          <div className="grid items-stretch gap-6 lg:grid-cols-[1.2fr_1fr]">
            {/* Left Card — Gaming Performance Matrix */}
            <div className="flex flex-col justify-between rounded-[24px] border border-[#0E0F12]/8 bg-white p-7 lg:p-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0E0F12]/8 pb-4">
                  <span className="font-mono text-[11px] font-bold tracking-[0.05em] text-[#52525B]">
                    GAMING PERFORMANCE // AVG FPS &amp; 1% LOWS
                  </span>
                  <span className="rounded-full bg-[#F5F5F7] px-3 py-1 font-mono text-[11px] font-semibold text-[#0E0F12]">
                    {gpuName.replace("NVIDIA GeForce ", "")} ·{" "}
                    {cpuName.replace("AMD ", "")}
                  </span>
                </div>

                <div className="mt-6 space-y-5">
                  {benchmarkRows.map((row) => (
                    <div key={row.title}>
                      <div className="mb-2 flex items-baseline justify-between gap-4">
                        <span className="text-[14px] font-semibold text-[#0E0F12]">
                          {row.title}
                        </span>
                        <div className="flex shrink-0 items-baseline gap-2.5">
                          <span className="font-display text-[18px] font-extrabold text-[#0E0F12]">
                            {row.avgFps} FPS
                          </span>
                          <span className="font-mono text-[11px] text-[#52525B]">
                            1% Low: {row.low1Fps}
                          </span>
                        </div>
                      </div>
                      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#F2F4F7]">
                        <motion.div
                          initial={false}
                          animate={{ width: `${row.avgPct}%` }}
                          transition={{
                            duration: 0.45,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="h-full rounded-full bg-[#0E0F12]"
                        />
                        <motion.div
                          initial={false}
                          animate={{ width: `${row.lowPct}%` }}
                          transition={{
                            duration: 0.45,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="absolute inset-y-0 left-0 rounded-full bg-[#E60000]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#0E0F12]/8 pt-4 font-mono text-[10px] text-[#52525B]">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#0E0F12]" /> AVG
                    FPS
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#E60000]" /> 1%
                    LOW FLOOR
                  </span>
                </div>
                <span>UPDATES LIVE WITH CONFIGURE SELECTION</span>
              </div>
            </div>

            {/* Right Card — 24-Hour Stress Test Telemetry */}
            <div className="flex flex-col justify-between rounded-[24px] bg-[#0E0F12] p-7 text-white lg:p-8">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#A1A1AA]">
                    24H OCCT STRESS TEST
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] font-bold text-white">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E60000]" />
                    ZERO THROTTLE PASS
                  </span>
                </div>

                {/* 3 Live Telemetry Metrics */}
                <div className="mt-6 grid grid-cols-3 gap-4 border-y border-white/10 py-5">
                  <div>
                    <p className="font-mono text-[10px] text-[#A1A1AA]">
                      PEAK GPU TEMP
                    </p>
                    <p className="font-display mt-1.5 whitespace-nowrap text-[24px] font-extrabold leading-none text-white sm:text-[26px]">
                      {effectiveTempC}°C
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] text-[#A1A1AA]">
                      ACOUSTIC FLOOR
                    </p>
                    <p className="font-display mt-1.5 whitespace-nowrap text-[24px] font-extrabold leading-none text-white sm:text-[26px]">
                      {model.acousticDba} dBA
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] text-[#A1A1AA]">
                      SUSTAINED DRAW
                    </p>
                    <p className="font-display mt-1.5 whitespace-nowrap text-[24px] font-extrabold leading-none text-white sm:text-[26px]">
                      {totalWatts}W
                    </p>
                  </div>
                </div>

                {/* 24-Hour Thermal Stability Curve */}
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="mb-3 flex items-center justify-between font-mono text-[10px] text-[#A1A1AA]">
                    <span>24H THERMAL STABILITY CURVE</span>
                    <span className="text-white">STEADY {effectiveTempC}°C</span>
                  </div>
                  <svg
                    viewBox="0 0 400 110"
                    className="h-[110px] w-full overflow-visible"
                    aria-label="24-hour thermal stability curve"
                  >
                    {/* Reference gridlines */}
                    <line
                      x1="0"
                      y1="20"
                      x2="400"
                      y2="20"
                      stroke="rgba(255,255,255,0.08)"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1="0"
                      y1="55"
                      x2="400"
                      y2="55"
                      stroke="rgba(255,255,255,0.08)"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1="0"
                      y1="90"
                      x2="400"
                      y2="90"
                      stroke="rgba(255,255,255,0.08)"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="2"
                      y="16"
                      fill="rgba(255,255,255,0.38)"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      80°C
                    </text>
                    <text
                      x="2"
                      y="51"
                      fill="rgba(255,255,255,0.38)"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      60°C
                    </text>
                    <text
                      x="2"
                      y="86"
                      fill="rgba(255,255,255,0.38)"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      40°C
                    </text>

                    {/* Flat steady thermal trace */}
                    <path
                      d="M 0 88 C 35 66, 65 53, 110 52 L 220 51 L 310 52 L 400 51"
                      fill="none"
                      stroke="#E60000"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="mt-1 flex justify-between font-mono text-[9px] text-[#71717A]">
                    <span>0H</span>
                    <span>6H</span>
                    <span>12H</span>
                    <span>18H</span>
                    <span>24H</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[10px] text-[#A1A1AA]">
                <span>LEAD ENGINEER // SIGNED QC PASS</span>
                <span className="text-white">0% THROTTLING</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SECTION 3 — APPLE STORE "CONFIGURE YOUR MACHINE" */}
      <section id="configure" className="bg-white py-24">
        <div className="mx-auto max-w-[1280px] px-6">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_1.05fr] xl:gap-16">
            {/* Left — Sticky Heading + PC Visual */}
            <div className="self-start lg:sticky lg:top-24">
              <div>
                <h2 className="font-display text-[30px] font-extrabold tracking-[-0.02em] text-[#0E0F12] sm:text-[36px]">
                  CONFIGURE YOUR {model.name}.
                </h2>
                <p className="mt-2 text-[15px] text-[#52525B]">
                  Select your hardware upgrades. Every change updates your spec
                  sheet and quote live.
                </p>
              </div>

              <div className="mt-6 flex flex-col items-center rounded-[28px] bg-[#F5F5F7] p-6 sm:p-8">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={model.image}
                  alt={model.name}
                  loading="lazy"
                  decoding="async"
                  className="max-h-[320px] w-auto object-contain drop-shadow-[0_24px_38px_rgba(14,15,18,0.14)] xl:max-h-[360px]"
                />
                <div className="mt-6 flex w-full flex-col gap-2 border-t border-[#0E0F12]/10 pt-4 font-mono text-[11px] text-[#52525B]">
                  <span>✓ Free Insured Foam-Crate Delivery</span>
                  <span>✓ 24h Burn-In Report Included</span>
                  <span>✓ 3-Year Direct Warranty</span>
                </div>
              </div>
            </div>

            {/* Right — Airy Light Option Cards (NO SOLID BLACK FILLS) */}
            <div className="space-y-10 pb-8">
              {model.upgrades.map((group) => {
                const activeIdx = selectedUpgrades[group.key] ?? 0;
                return (
                  <div key={group.key} className="flex flex-col gap-3">
                    <h3 className="text-[16px] font-bold text-[#0E0F12]">
                      {group.label}
                    </h3>
                    <div className="flex flex-col gap-3">
                      {group.options.map((opt, idx) => {
                        const picked = activeIdx === idx;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setSelectedUpgrades((prev) => ({
                                ...prev,
                                [group.key]: idx,
                              }))
                            }
                            className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-white p-5 text-left transition-all ${
                              picked
                                ? "border-2 border-[#0E0F12] shadow-sm"
                                : "border border-[#0E0F12]/15 hover:border-[#0E0F12]/40"
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                {picked && (
                                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E60000]" />
                                )}
                                <span className="text-[15px] font-semibold text-[#0E0F12]">
                                  {opt.name}
                                </span>
                              </div>
                              <p className="mt-1 font-mono text-[11px] text-[#52525B]">
                                {opt.detail}
                              </p>
                            </div>
                            <span className="shrink-0 text-[14px] font-medium text-[#0E0F12]">
                              {opt.delta === 0
                                ? "Included"
                                : opt.delta > 0
                                  ? `+$${opt.delta.toLocaleString()}`
                                  : `-$${Math.abs(opt.delta).toLocaleString()}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Open Builder Escape Hatch */}
              <Link
                href="/configurator"
                className="flex items-center justify-between rounded-2xl border border-[#0E0F12]/10 bg-[#F5F5F7] p-5 text-[13px] font-medium text-[#0E0F12] transition-colors hover:border-[#0E0F12]/30"
              >
                <span>
                  Need a specific part not listed here? Open in our 60,000+ Part
                  Open Builder
                </span>
                <span className="ml-3 shrink-0 font-semibold">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SECTION 4 — APPLE-STYLE TECH SPECS & WHAT'S IN THE BOX */}
      <section id="specs" className="bg-[#F5F5F7] py-20">
        <div className="mx-auto max-w-[1280px] px-6">
          <h2 className="font-display mb-8 text-[30px] font-extrabold tracking-[-0.02em] text-[#0E0F12] sm:text-[36px]">
            TECH SPECS
          </h2>

          <div>
            {liveSpecs.map((item) => (
              <div
                key={item.slot}
                className="grid grid-cols-1 gap-4 border-t border-[#0E0F12]/[0.12] py-6 md:grid-cols-[260px_1fr]"
              >
                <span className="text-[15px] font-bold text-[#0E0F12]">
                  {item.label}
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-[#0E0F12]">
                    {item.part}
                  </p>
                  <p className="mt-1 font-mono text-[12px] text-[#52525B]">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* What's in the Box */}
          <div className="mt-12 rounded-[24px] bg-white p-8">
            <p className="mb-6 font-mono text-[11px] font-bold tracking-[0.06em] text-[#52525B]">
              WHAT&apos;S IN THE BOX
            </p>
            <div className="grid grid-cols-1 gap-6 text-center sm:grid-cols-2 md:grid-cols-4">
              <div className="rounded-xl bg-[#F5F5F7] px-4 py-5">
                <p className="text-[13px] font-semibold text-[#0E0F12]">
                  {model.name} Workstation
                </p>
              </div>
              <div className="rounded-xl bg-[#F5F5F7] px-4 py-5">
                <p className="text-[13px] font-semibold text-[#0E0F12]">
                  Signed 24h Thermal Log
                </p>
              </div>
              <div className="rounded-xl bg-[#F5F5F7] px-4 py-5">
                <p className="text-[13px] font-semibold text-[#0E0F12]">
                  Braided Power &amp; Wi-Fi Antenna
                </p>
              </div>
              <div className="rounded-xl bg-[#F5F5F7] px-4 py-5">
                <p className="text-[13px] font-semibold text-[#0E0F12]">
                  Spare Modular PSU Cables
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FIXED APPLE-STYLE BOTTOM SUMMARY BAR */}
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#0E0F12]/10 bg-white/95 backdrop-blur-md will-change-transform"
      >
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="font-display text-[24px] font-extrabold leading-none text-[#0E0F12]">
              ${totalPrice.toLocaleString()}
            </p>
            <p className="mt-1 text-[12px] text-[#52525B]">
              {totalWatts}W Est. Draw · Ships in 5–7 Days
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDownloadSpecPdf}
              className="inline-flex items-center gap-2 rounded-full border border-[#0E0F12]/20 bg-white px-5 py-2.5 text-[13px] font-semibold text-[#0E0F12] transition-colors hover:border-[#0E0F12]"
            >
              <Download className="h-4 w-4" />
              Download Spec PDF
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedTicket(null);
                setQuoteOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#0E0F12] px-6 py-3 text-[13px] font-semibold text-white transition-transform hover:scale-[1.02]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
              Reserve &amp; Discuss Build →
            </button>
          </div>
        </div>
      </motion.div>

      {/* Workshop Quote / WhatsApp Modal */}
      {quoteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0F12]/40 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-[520px] rounded-[24px] border border-[#0E0F12]/10 bg-white p-7 shadow-2xl">
            <button
              type="button"
              aria-label="Close modal"
              onClick={() => setQuoteOpen(false)}
              className="absolute right-5 top-5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#0E0F12]/10 text-[#52525B] hover:text-[#0E0F12]"
            >
              <X className="h-4 w-4" />
            </button>

            {submittedTicket ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#E60000]" />
                <p className="mt-4 font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
                  RESERVATION CONFIRMED // {submittedTicket}
                </p>
                <h3 className="font-display mt-1 text-[22px] font-extrabold text-[#0E0F12]">
                  {model.name} QUEUED
                </h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-[#52525B]">
                  Our lead builder will confirm stock allocation and delivery
                  scheduling for your ${totalPrice.toLocaleString()} build
                  shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setQuoteOpen(false)}
                  className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#0E0F12] px-7 text-[13px] font-semibold text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmittedTicket(`#GW-${model.id.slice(3, 5)}94`);
                }}
                className="flex flex-col gap-4"
              >
                <div>
                  <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
                    {model.id} // ${totalPrice.toLocaleString()}
                  </p>
                  <h3 className="font-display text-[22px] font-extrabold text-[#0E0F12]">
                    RESERVE &amp; DISCUSS BUILD
                  </h3>
                  <p className="mt-1 text-[13px] text-[#52525B]">
                    Confirm stock or request minor adjustments with a senior
                    builder.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Your Name"
                    className="h-11 rounded-xl border border-[#0E0F12]/15 bg-[#F5F5F7] px-4 text-[13px] text-[#0E0F12] focus:border-[#0E0F12] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={clientContact}
                    onChange={(e) => setClientContact(e.target.value)}
                    placeholder="Phone or WhatsApp"
                    className="h-11 rounded-xl border border-[#0E0F12]/15 bg-[#F5F5F7] px-4 text-[13px] text-[#0E0F12] focus:border-[#0E0F12] focus:bg-white focus:outline-none"
                  />
                </div>

                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional notes (e.g. delivery date, software pre-install)"
                  className="rounded-xl border border-[#0E0F12]/15 bg-[#F5F5F7] p-3.5 text-[13px] text-[#0E0F12] focus:border-[#0E0F12] focus:bg-white focus:outline-none"
                />

                <div className="mt-1 flex flex-col gap-2.5">
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#0E0F12]/20 bg-white text-[13px] font-semibold text-[#0E0F12] transition-colors hover:border-[#0E0F12]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Send via WhatsApp
                  </a>
                  <button
                    type="submit"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0E0F12] text-[13px] font-semibold text-white transition-transform hover:scale-[1.01]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                    Submit Reservation →
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
