"use client";

import { Link } from "next-view-transitions";
import { useEffect, useMemo, useState } from "react";
import {
  Box,
  CheckCircle2,
  CircuitBoard,
  Cpu,
  Download,
  ExternalLink,
  Fan,
  HardDrive,
  MemoryStick,
  Monitor,
  Plus,
  Search,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { PartCategory, PartItem } from "@/app/api/parts/route";
import { WORKSHOP_INFO } from "@/lib/workshop";

interface SlotMeta {
  num: string;
  key: PartCategory;
  shortLabel: string;
  title: string;
  placeholder: string;
  icon: LucideIcon;
  chips: string[];
}

const SLOTS: SlotMeta[] = [
  {
    num: "01",
    key: "case",
    shortLabel: "CHASSIS",
    title: "CHASSIS",
    placeholder: "Search cases (e.g. Lian Li O11, Fractal North, FormD T1...)",
    icon: Box,
    chips: ["All", "ATX", "Compact SFF", "Dual-Chamber"],
  },
  {
    num: "02",
    key: "video-card",
    shortLabel: "GPU",
    title: "GRAPHICS (GPU)",
    placeholder: "Search GPUs (e.g. RTX 5090, RTX 5080, RTX 5070 Ti...)",
    icon: Monitor,
    chips: ["All", "RTX 5090", "RTX 5080", "RTX 5070 Ti"],
  },
  {
    num: "03",
    key: "cpu",
    shortLabel: "CPU",
    title: "PROCESSOR (CPU)",
    placeholder: "Search CPUs (e.g. 9950X3D, 9800X3D, Core Ultra 9 285K...)",
    icon: Cpu,
    chips: ["All", "Ryzen 9", "Ryzen 7", "Core Ultra"],
  },
  {
    num: "04",
    key: "motherboard",
    shortLabel: "MOTHERBOARD",
    title: "MOTHERBOARD",
    placeholder: "Search boards (e.g. X870E, ProArt, Z890, B850-I...)",
    icon: CircuitBoard,
    chips: ["All", "AM5", "LGA1851", "Mini-ITX"],
  },
  {
    num: "05",
    key: "cpu-cooler",
    shortLabel: "COOLING",
    title: "COOLING",
    placeholder: "Search coolers (e.g. 360mm AIO, Noctua NH-D15, Kraken...)",
    icon: Fan,
    chips: ["All", "360mm", "Noctua", "Kraken"],
  },
  {
    num: "06",
    key: "memory",
    shortLabel: "RAM",
    title: "MEMORY (RAM)",
    placeholder: "Search RAM (e.g. 64GB, DDR5-6400, Dominator, Flare X5...)",
    icon: MemoryStick,
    chips: ["All", "64GB", "32GB", "128GB"],
  },
  {
    num: "07",
    key: "internal-hard-drive",
    shortLabel: "STORAGE",
    title: "STORAGE (NVME)",
    placeholder: "Search SSDs (e.g. 4TB, 990 Pro, T705, Gen5...)",
    icon: HardDrive,
    chips: ["All", "4TB", "2TB", "Gen5"],
  },
  {
    num: "08",
    key: "power-supply",
    shortLabel: "PSU",
    title: "POWER SUPPLY",
    placeholder: "Search PSUs (e.g. 1000W, 1200W, Seasonic, SFX...)",
    icon: Zap,
    chips: ["All", "1000W", "1200W", "SFX"],
  },
];

type WorkloadType = "4K Gaming" | "AI / ML" | "Video Editing" | "3D Rendering";

function parsePriceNumber(price: string): number | null {
  const cleaned = price.replace(/[^0-9.]/g, "");
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : null;
}

export default function ConfiguratorPage() {
  const [activeSlotIdx, setActiveSlotIdx] = useState<number>(0);
  const [build, setBuild] = useState<Partial<Record<PartCategory, PartItem>>>({
    case: {
      id: "cur-case-1",
      name: "GAMERZWORKSHOP GW-02 Apex Mid-Tower",
      specs: "ATX · CNC Brushed Aluminum · 4mm Tempered Glass",
      price: "$289",
      watts: 0,
      category: "case",
    },
  });

  const [query, setQuery] = useState("");
  const [activeChip, setActiveChip] = useState("All");
  const [results, setResults] = useState<PartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customLink, setCustomLink] = useState("");

  const [quoteOpen, setQuoteOpen] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [targetBudget, setTargetBudget] = useState("$4,500 – $5,500");
  const [workload, setWorkload] = useState<WorkloadType>("4K Gaming");
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  const [buildSerial, setBuildSerial] = useState("#GW-0942");

  useEffect(() => {
    setBuildSerial(`#GW-${Math.floor(1000 + Math.random() * 9000)}`);
  }, []);

  const activeSlot = SLOTS[activeSlotIdx];

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          category: activeSlot.key,
          q: query,
        });
        const res = await fetch(`/api/parts?${params.toString()}`);
        const data = await res.json();
        if (!cancelled && Array.isArray(data.results)) {
          setResults(data.results);
        }
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 160);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activeSlot.key, query]);

  const selectedCount = useMemo(
    () => SLOTS.filter((s) => Boolean(build[s.key])).length,
    [build]
  );

  const totalWatts = useMemo(
    () => SLOTS.reduce((sum, s) => sum + (build[s.key]?.watts ?? 0), 0),
    [build]
  );

  const { estimatedTotal, hasQuoteOnly } = useMemo(() => {
    let sum = 0;
    let quoteOnly = false;
    let pricedCount = 0;
    for (const slot of SLOTS) {
      const part = build[slot.key];
      if (!part) continue;
      const val = parsePriceNumber(part.price);
      if (val !== null) {
        sum += val;
        pricedCount += 1;
      } else {
        quoteOnly = true;
      }
    }
    return {
      estimatedTotal: pricedCount > 0 ? sum : null,
      hasQuoteOnly: quoteOnly,
    };
  }, [build]);

  const progressPct = Math.round((selectedCount / SLOTS.length) * 100);

  const switchSlot = (idx: number) => {
    setActiveSlotIdx(idx);
    setQuery("");
    setActiveChip("All");
    setShowCustomForm(false);
  };

  const handleSelectPart = (part: PartItem) => {
    setBuild((prev) => ({ ...prev, [activeSlot.key]: part }));
    setShowCustomForm(false);
    if (activeSlotIdx < SLOTS.length - 1) {
      switchSlot(activeSlotIdx + 1);
    }
  };

  const handleAddCustomPart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const customItem: PartItem = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      specs: customLink.trim()
        ? `Custom Link · ${customLink.trim()}`
        : "Customer-Specified Custom Component",
      price: "Quote on Request",
      watts:
        activeSlot.key === "video-card"
          ? 350
          : activeSlot.key === "cpu"
            ? 150
            : 0,
      category: activeSlot.key,
    };
    handleSelectPart(customItem);
    setCustomName("");
    setCustomLink("");
  };

  const handleRemoveSlot = (cat: PartCategory) => {
    setBuild((prev) => {
      const next = { ...prev };
      delete next[cat];
      return next;
    });
  };

  const handleDownloadPdf = async () => {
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
    doc.text("GAMERZWORKSHOP", 40, 40);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(212, 212, 216);
    doc.text("ARCHITECTURAL CUSTOM PC BUILD MANIFEST", 40, 56);
    doc.setFontSize(8);
    doc.setTextColor(161, 161, 170);
    doc.text(
      `${WORKSHOP_INFO.shortAddress}  |  ${WORKSHOP_INFO.phoneDisplay}  |  ${WORKSHOP_INFO.domain}`,
      40,
      72
    );

    doc.setFont("courier", "bold");
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text(`SERIAL: ${buildSerial}`, pageWidth - 40, 40, { align: "right" });
    doc.setFont("courier", "normal");
    doc.setFontSize(9);
    doc.setTextColor(161, 161, 170);
    doc.text(
      `EST. LOAD: ${totalWatts > 0 ? `${totalWatts}W` : "TBD"}  |  ${selectedCount}/8 PARTS`,
      pageWidth - 40,
      58,
      { align: "right" }
    );

    const rows = SLOTS.map((slot) => {
      const item = build[slot.key];
      return [
        `${slot.num} ${slot.shortLabel}`,
        item ? item.name : "Not Selected",
        item ? item.specs : "—",
        item ? item.price : "—",
      ];
    });

    autoTable(doc, {
      startY: 112,
      head: [["SLOT", "SELECTED COMPONENT", "SPECIFICATIONS", "EST. MARKET"]],
      body: rows,
      theme: "grid",
      headStyles: {
        fillColor: [14, 15, 18],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8.5,
      },
      styles: {
        fontSize: 8.5,
        textColor: [14, 15, 18],
        cellPadding: 8,
        lineColor: [228, 228, 231],
      },
      columnStyles: {
        0: { cellWidth: 95, fontStyle: "bold" },
        1: { cellWidth: 170, fontStyle: "bold" },
        2: { cellWidth: 180 },
        3: { cellWidth: 70, halign: "right" },
      },
    });

    const finalY =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ((doc as any).lastAutoTable?.finalY as number | undefined) ?? 560;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(82, 82, 91);
    doc.text(
      "Note: Final pricing, BIOS curve calibration, and 24-hour OCCT thermal certification are confirmed by our workshop engineers.",
      40,
      finalY + 26
    );
    doc.setFont("courier", "bold");
    doc.setTextColor(14, 15, 18);
    doc.text(
      `${WORKSHOP_INFO.phoneDisplay}  |  ${WORKSHOP_INFO.domain}  |  ${WORKSHOP_INFO.shortAddress}`,
      40,
      finalY + 46
    );

    doc.save("GAMERZWORKSHOP-Build-Manifest.pdf");
  };

  const buildWhatsAppUrl = () => {
    const lines = [
      `*${WORKSHOP_INFO.name} — Custom Build Quote (${buildSerial})*`,
      `Name: ${clientName || "Customer"}`,
      `Contact: ${clientContact || "N/A"}`,
      `Workload: ${workload}`,
      `Target Budget: ${targetBudget}`,
      "",
      "*Selected Parts:*",
      ...SLOTS.map((s) => {
        const item = build[s.key];
        return `• ${s.num} ${s.shortLabel}: ${item ? `${item.name} (${item.price})` : "Need Recommendation"}`;
      }),
      "",
      `Est. Draw: ${totalWatts}W | Parts Selected: ${selectedCount}/8`,
    ];
    return `https://wa.me/${WORKSHOP_INFO.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F2F4F7] via-[#FFFFFF] to-[#E8EBEF] text-[#0E0F12]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col px-6 py-5 lg:px-12">
        {/* 1. Floating Frosted-Glass Top Bar with 2px Progress Edge */}
        <header className="relative overflow-hidden rounded-full border border-[#0E0F12]/10 bg-white/80 px-5 py-2.5 shadow-sm backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="text-[13px] font-medium text-[#52525B] transition-colors hover:text-[#0E0F12]"
              >
                ← Home
              </Link>
              <span className="h-4 w-px bg-[#0E0F12]/10" />
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0E0F12] p-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/gw-logo.png"
                  alt="GW"
                  className="h-full w-full object-contain"
                />
              </span>
              <span className="font-mono text-[12px] font-bold text-[#0E0F12]">
                OPEN BUILDER
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#F4F4F5] px-3.5 py-1.5 font-mono text-[11px] font-bold text-[#0E0F12]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                {selectedCount} / 8 SELECTED
              </span>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0E0F12]/15 bg-white px-4 py-1.5 text-[12px] font-semibold text-[#0E0F12] transition-colors hover:border-[#0E0F12]"
              >
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </button>
            </div>
          </div>

          {/* Razor-thin 2px Surgical Red Progress Bar */}
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-[#0E0F12]/[0.06]">
            <div
              className="h-full bg-[#E60000] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </header>

        {/* 2. 2-Column Hardware Cockpit Grid */}
        <div className="mt-6 grid flex-1 grid-cols-1 items-start gap-6 lg:grid-cols-[1.1fr_1fr]">
          {/* LEFT COLUMN — Visual Rig Preview + 2x4 Architectural Bento Grid */}
          <div className="flex flex-col">
            {/* Top Visual Studio Card */}
            <div className="flex flex-col items-center justify-between gap-6 rounded-[20px] border border-[#0E0F12]/10 bg-white/80 p-5 backdrop-blur-md sm:flex-row">
              <div className="relative flex h-[150px] w-full max-w-[240px] shrink-0 items-center justify-center">
                <span
                  aria-hidden="true"
                  className="font-display pointer-events-none absolute inset-0 flex select-none items-center justify-center text-[32px] font-extrabold tracking-[-0.04em] text-[#0E0F12]/[0.05]"
                >
                  GW-CUSTOM
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/pc-apex.png"
                  alt="Custom Hardware Rig"
                  className="relative z-10 h-[150px] object-contain drop-shadow-xl"
                />
              </div>

              <div className="flex flex-1 flex-col gap-3 sm:items-end sm:text-right">
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
                    EST. BUILD TOTAL
                  </p>
                  <p className="font-display text-[24px] font-extrabold leading-tight text-[#0E0F12]">
                    {estimatedTotal !== null
                      ? `$${estimatedTotal.toLocaleString()}${hasQuoteOnly ? "+" : ""}`
                      : "Custom Quote"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-5 sm:justify-end">
                  <div>
                    <p className="font-mono text-[10px] text-[#52525B]">
                      EST. WATTAGE
                    </p>
                    <p className="font-mono text-[14px] font-bold text-[#0E0F12]">
                      {totalWatts > 0 ? `${totalWatts}W` : "0W"}
                    </p>
                  </div>
                  <span className="h-6 w-px bg-[#0E0F12]/10" />
                  <div>
                    <p className="font-mono text-[10px] text-[#52525B]">
                      STATUS
                    </p>
                    <p className="inline-flex items-center gap-1.5 font-mono text-[12px] font-bold text-[#0E0F12]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                      {selectedCount}/8 SLOTS CONFIGURED
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom 2x4 Hardware Slot Grid */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SLOTS.map((slot, idx) => {
                const picked = build[slot.key];
                const isActive = activeSlotIdx === idx;
                const Icon = slot.icon;

                if (isActive) {
                  return (
                    <div
                      key={slot.key}
                      onClick={() => switchSlot(idx)}
                      className="flex min-h-[106px] cursor-pointer flex-col justify-between rounded-[16px] bg-[#0E0F12] p-4 text-white shadow-lg transition-all"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.06em] text-white/80">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                          {slot.num} {slot.shortLabel}
                        </span>
                        <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[9px] font-bold text-white">
                          SEARCHING...
                        </span>
                      </div>

                      {picked ? (
                        <div className="flex items-end justify-between gap-2">
                          <p className="truncate text-[13px] font-semibold text-white">
                            {picked.name}
                          </p>
                          <span className="shrink-0 font-mono text-[11px] font-bold text-white/80">
                            {picked.price}
                          </span>
                        </div>
                      ) : (
                        <p className="text-[12px] text-white/60">
                          Select from live database →
                        </p>
                      )}
                    </div>
                  );
                }

                if (picked) {
                  return (
                    <div
                      key={slot.key}
                      onClick={() => switchSlot(idx)}
                      className="group flex min-h-[106px] cursor-pointer flex-col justify-between rounded-[16px] border-[1.5px] border-[#0E0F12]/20 bg-white p-4 transition-all hover:border-[#0E0F12]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                          {slot.num} {slot.shortLabel}
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${slot.shortLabel}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveSlot(slot.key);
                          }}
                          className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#71717A] transition-colors hover:bg-[#0E0F12]/5 hover:text-[#E60000]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-end justify-between gap-2">
                        <p className="truncate text-[13px] font-bold text-[#0E0F12]">
                          {picked.name}
                        </p>
                        <span className="shrink-0 font-mono text-[11px] font-bold text-[#0E0F12]">
                          {picked.price}
                        </span>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={slot.key}
                    onClick={() => switchSlot(idx)}
                    className="group flex min-h-[106px] cursor-pointer flex-col justify-between rounded-[16px] border border-[#0E0F12]/[0.08] bg-white/60 p-4 transition-all hover:border-[#0E0F12]/30 hover:bg-white"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
                        {slot.num} {slot.shortLabel}
                      </span>
                      <Icon className="h-4 w-4 text-[#71717A] transition-colors group-hover:text-[#0E0F12]" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#52525B] group-hover:text-[#0E0F12]">
                      + Select
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN — High-Contrast Search Deck + Matte-Black Command Dock */}
          <aside className="sticky top-5 flex flex-col rounded-[24px] border border-[#0E0F12]/10 bg-white/95 p-6 shadow-[0_20px_50px_rgba(14,15,18,0.06)] backdrop-blur-xl">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
                  SLOT {activeSlot.num} OF 08 // LIVE DATABASE
                </p>
                <h1 className="font-display text-[24px] font-extrabold tracking-[-0.02em] text-[#0E0F12] sm:text-[26px]">
                  {activeSlot.title}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomForm((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-full border border-[#0E0F12]/15 px-3 py-1.5 font-mono text-[10px] font-bold text-[#0E0F12] transition-colors hover:border-[#0E0F12]"
              >
                <Plus className="h-3 w-3" />
                {showCustomForm ? "Back to Search" : "Custom Part / Link"}
              </button>
            </div>

            {!showCustomForm ? (
              <>
                {/* Elevated Search Input */}
                <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#F4F5F7] px-4 py-3 transition-all focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0E0F12]">
                  <Search className="h-4 w-4 shrink-0 text-[#71717A]" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActiveChip("All");
                    }}
                    placeholder={activeSlot.placeholder}
                    className="w-full bg-transparent text-[13px] font-medium text-[#0E0F12] placeholder-[#71717A] focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setActiveChip("All");
                      }}
                      className="text-[#71717A] hover:text-[#0E0F12]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Quick-Filter Chips */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {activeSlot.chips.map((chip) => {
                    const isChipActive = activeChip === chip;
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => {
                          setActiveChip(chip);
                          setQuery(chip === "All" ? "" : chip);
                        }}
                        className={`rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors ${
                          isChipActive
                            ? "bg-[#0E0F12] text-white"
                            : "bg-[#F4F5F7] text-[#52525B] hover:text-[#0E0F12]"
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>

                {/* Rich Part Cards */}
                <div className="mt-4 max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
                  {loading ? (
                    <div className="py-12 text-center font-mono text-[12px] text-[#52525B]">
                      Searching 60,000+ open-source parts…
                    </div>
                  ) : results.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#0E0F12]/15 bg-[#FAFAFA] p-6 text-center">
                      <p className="text-[13px] font-semibold text-[#0E0F12]">
                        No exact match for &ldquo;{query}&rdquo;
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomName(query);
                          setShowCustomForm(true);
                        }}
                        className="mt-2 font-mono text-[11px] font-bold text-[#E60000] hover:underline"
                      >
                        + Add &ldquo;{query}&rdquo; as a custom part →
                      </button>
                    </div>
                  ) : (
                    results.map((item) => {
                      const isPicked = build[activeSlot.key]?.id === item.id;
                      const specPills = item.specs
                        .split(" · ")
                        .filter(Boolean)
                        .slice(0, 3);
                      return (
                        <div
                          key={item.id}
                          onClick={() => handleSelectPart(item)}
                          className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                            isPicked
                              ? "border-[#0E0F12] bg-white shadow-sm"
                              : "border-[#0E0F12]/[0.08] bg-[#FAFAFA] hover:border-[#0E0F12] hover:bg-white"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[14px] font-semibold text-[#0E0F12]">
                              {item.name}
                            </p>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {specPills.map((sp) => (
                                <span
                                  key={sp}
                                  className="rounded bg-[#0E0F12]/5 px-2 py-0.5 font-mono text-[10px] text-[#52525B]"
                                >
                                  {sp}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-col items-end gap-1.5">
                            <span className="font-mono text-[13px] font-bold text-[#0E0F12]">
                              {item.price}
                            </span>
                            {isPicked ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0F12] px-3 py-1 font-mono text-[10px] font-bold text-white">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                                ✓ Added
                              </span>
                            ) : (
                              <span className="rounded-full border border-[#0E0F12]/15 bg-white px-3 py-1 font-mono text-[10px] font-bold text-[#0E0F12]">
                                + Add
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            ) : (
              <form
                onSubmit={handleAddCustomPart}
                className="mt-4 flex flex-col gap-3 rounded-xl border border-[#0E0F12]/10 bg-[#FAFAFA] p-5"
              >
                <p className="text-[13px] font-semibold text-[#0E0F12]">
                  Can&apos;t find it? Add custom part or paste web link
                </p>
                <input
                  type="text"
                  required
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Exact component name (e.g. Custom Waterblock / GPU)"
                  className="h-11 rounded-xl border border-[#0E0F12]/15 bg-white px-4 text-[13px] text-[#0E0F12] focus:border-[#0E0F12] focus:outline-none"
                />
                <input
                  type="text"
                  value={customLink}
                  onChange={(e) => setCustomLink(e.target.value)}
                  placeholder="Optional product URL or spec notes"
                  className="h-11 rounded-xl border border-[#0E0F12]/15 bg-white px-4 font-mono text-[12px] text-[#0E0F12] focus:border-[#0E0F12] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-[#0E0F12] text-[13px] font-semibold text-white transition-transform hover:scale-[1.01]"
                >
                  Add to Slot {activeSlot.num} →
                </button>
              </form>
            )}

            {/* Bottom Matte-Black Command Dock */}
            <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-[18px] bg-[#0E0F12] p-4 text-white sm:flex-row">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-semibold text-[#0E0F12] transition-transform hover:scale-[1.02] sm:w-auto"
              >
                <Download className="h-4 w-4" />
                Download Build PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmittedTicket(null);
                  setQuoteOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E60000] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#cc0000] sm:w-auto"
              >
                Send to Workshop →
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* Workshop Quote Modal */}
      {quoteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0F12]/40 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-[540px] rounded-[24px] border border-[#0E0F12]/10 bg-white p-7 shadow-2xl">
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
                  TICKET CONFIRMED // {submittedTicket}
                </p>
                <h3 className="font-display mt-1 text-[24px] font-extrabold text-[#0E0F12]">
                  SENT TO WORKSHOP ENGINEERS
                </h3>
                <p className="mt-2 text-[14px] leading-[1.55] text-[#52525B]">
                  Our lead builder will review compatibility, thermal curves,
                  and final workshop pricing for your {selectedCount}-part spec
                  and reach out shortly.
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
                  setSubmittedTicket(buildSerial);
                }}
                className="flex flex-col gap-4"
              >
                <div>
                  <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
                    WORKSHOP REVIEW // {buildSerial}
                  </p>
                  <h3 className="font-display text-[22px] font-extrabold text-[#0E0F12]">
                    PRICE &amp; PERFORMANCE CHECK
                  </h3>
                  <p className="mt-1 text-[13px] text-[#52525B]">
                    {selectedCount} of 8 components attached ({totalWatts}W est.
                    load).
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Your Name"
                    className="h-11 rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-4 text-[13px] text-[#0E0F12] focus:border-[#0E0F12] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={clientContact}
                    onChange={(e) => setClientContact(e.target.value)}
                    placeholder="Phone or WhatsApp"
                    className="h-11 rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-4 text-[13px] text-[#0E0F12] focus:border-[#0E0F12] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={targetBudget}
                    onChange={(e) => setTargetBudget(e.target.value)}
                    placeholder="Target Budget"
                    className="h-11 rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-4 font-mono text-[12px] text-[#0E0F12] focus:border-[#0E0F12] focus:bg-white focus:outline-none"
                  />
                  <select
                    value={workload}
                    onChange={(e) =>
                      setWorkload(e.target.value as WorkloadType)
                    }
                    className="h-11 rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-3 text-[13px] font-medium text-[#0E0F12] focus:border-[#0E0F12] focus:bg-white focus:outline-none"
                  >
                    <option value="4K Gaming">4K Gaming</option>
                    <option value="AI / ML">AI / ML</option>
                    <option value="Video Editing">Video Editing</option>
                    <option value="3D Rendering">3D Rendering</option>
                  </select>
                </div>

                <div className="mt-2 flex flex-col gap-2.5">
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
                    Submit Quote Request →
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
