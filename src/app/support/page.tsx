"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "next-view-transitions";
import {
  ArrowUpRight,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Plus,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { WORKSHOP_INFO } from "@/lib/workshop";

type FaqCategory = "All" | "Shipping" | "Warranty" | "Upgrades";

interface FaqItem {
  q: string;
  a: string;
  category: Exclude<FaqCategory, "All">;
}

const FAQS: FaqItem[] = [
  {
    category: "Shipping",
    q: "How do you prevent GPU sag during shipping?",
    a: "Every rig ships with custom-molded anti-static expanding Instapak foam locked around the GPU shroud, encased inside a shock-monitored composite crate insured for full replacement value.",
  },
  {
    category: "Shipping",
    q: "Do I receive the 24-hour stress test report?",
    a: "Yes. A signed physical telemetry certificate and digital OCCT thermal & acoustic log accompany every serialized machine in the crate.",
  },
  {
    category: "Upgrades",
    q: "Can I upgrade parts myself without voiding warranty?",
    a: "Absolutely. Upgrading storage, RAM, or GPUs never voids your 3-year coverage on GAMERZWORKSHOP-supplied hardware or workmanship.",
  },
  {
    category: "Upgrades",
    q: "Do builds support international 100–240V power?",
    a: "Every power supply we install is auto-switching 100–240V 80+ Titanium/Platinum certified and shipped with the matching regional power cable.",
  },
  {
    category: "Warranty",
    q: "How do I initiate a warranty claim or RMA?",
    a: "Enter your build serial ID or contact your assigned lead technician directly. We dispatch cross-shipped advance replacement parts with prepaid return transit.",
  },
  {
    category: "Warranty",
    q: "What is covered under the 3-year workshop warranty?",
    a: "Labor, diagnostics, thermal repasting, cable servicing, BIOS updates, and direct coordination with official brand service centers for every component we install.",
  },
];

const FAQ_CATEGORIES: FaqCategory[] = ["All", "Shipping", "Warranty", "Upgrades"];

const TRACK_STAGES = [
  { num: "01", label: "Parts Allocated", note: "Inspected & serialized" },
  { num: "02", label: "In Assembly", note: "Single-tech hand build" },
  { num: "03", label: "24h Burn-In", note: "OCCT thermal soak" },
  { num: "04", label: "Shipped", note: "Insured foam crate" },
];

interface TrackRecord {
  serial: string;
  model: string;
  stageIndex: number;
  statusLabel: string;
  telemetry: string;
}

const SAMPLE_BUILDS: Record<string, TrackRecord> = {
  "#GW-0942": {
    serial: "#GW-0942",
    model: "APEX 4K ULTRA",
    stageIndex: 2,
    statusLabel: "24h burn-in active",
    telemetry: "GPU 61°C · CPU 56°C · 23.8 dBA",
  },
  "#GW-1024": {
    serial: "#GW-1024",
    model: "STUDIO SILENCE",
    stageIndex: 1,
    statusLabel: "In assembly",
    telemetry: "Cooler mount & cable routing",
  },
  "#GW-0817": {
    serial: "#GW-0817",
    model: "COMPACT SFF",
    stageIndex: 3,
    statusLabel: "Dispatched",
    telemetry: "Instapak crate · Insured pan-India",
  },
};

const PILLARS = [
  {
    icon: ShieldCheck,
    stat: "3 years",
    title: "Parts & labor warranty",
    detail:
      "Advance component replacement, BIOS care, and prepaid insured return transit included with every build.",
  },
  {
    icon: Wrench,
    stat: "Direct",
    title: "1-on-1 engineer diagnostics",
    detail:
      "Talk directly to the Gaya workshop technician who assembled your system—zero call centers or ticket queues.",
  },
  {
    icon: PackageCheck,
    stat: "100%",
    title: "Insured foam-crated freight",
    detail:
      "Custom expanding Instapak foam locks every GPU and cooler in place for full-value pan-India delivery.",
  },
];

export default function SupportPage() {
  const [openFaq, setOpenFaq] = useState<string>(FAQS[0].q);
  const [faqCategory, setFaqCategory] = useState<FaqCategory>("All");
  const [serialInput, setSerialInput] = useState("#GW-0942");
  const [activeRecord, setActiveRecord] = useState<TrackRecord>(
    SAMPLE_BUILDS["#GW-0942"]
  );

  const lookupSerial = (raw: string) => {
    const cleaned = raw.trim().toUpperCase();
    const normalized = cleaned.startsWith("#") ? cleaned : `#${cleaned}`;
    if (SAMPLE_BUILDS[normalized]) {
      setActiveRecord(SAMPLE_BUILDS[normalized]);
      setSerialInput(normalized);
      return;
    }
    setActiveRecord({
      serial: normalized || "#GW-0942",
      model: "Custom Commission",
      stageIndex: 2,
      statusLabel: "24h burn-in active",
      telemetry: "Contact WhatsApp for live bench photos",
    });
  };

  const visibleFaqs =
    faqCategory === "All"
      ? FAQS
      : FAQS.filter((item) => item.category === faqCategory);

  const progressPct = ((activeRecord.stageIndex + 1) / TRACK_STAGES.length) * 100;

  return (
    <div className="min-h-screen bg-white pt-28 font-sans text-[#0A0A0B] lg:pt-32">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-20 px-6 pb-24 md:px-10 lg:gap-24 lg:px-12">
        {/* 1. EDITORIAL HERO WITH REAL WORKSHOP PHOTOGRAPHY */}
        <header className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#DC1F3B]">
              <span className="h-2 w-2 rounded-full bg-[#DC1F3B]" />
              Concierge support · Gaya workshop
            </p>
            <h1 className="mt-3 text-[clamp(2.6rem,4.6vw,4.3rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#0A0A0B]">
              Built to last.
              <br />
              Backed for life.
            </h1>
            <p className="mt-5 max-w-[46ch] text-[17px] leading-[1.6] text-[#3F3F46]">
              Track your serialized build from bench to doorstep, speak directly
              with our engineers, or open a priority warranty request in under a
              minute.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={`https://wa.me/${WORKSHOP_INFO.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#0A0A0B] px-6 text-[14px] font-semibold text-white transition-transform hover:scale-[1.02]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp support
              </a>
              <a
                href={WORKSHOP_INFO.phoneHref}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#0A0A0B]/15 bg-white px-6 text-[14px] font-semibold text-[#0A0A0B] transition-colors hover:border-[#0A0A0B]"
              >
                <Phone className="h-4 w-4" />
                {WORKSHOP_INFO.phoneDisplay}
              </a>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-[#0A0A0B]/10 pt-5 text-[13.5px] text-[#3F3F46]">
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#DC1F3B]" />
                {WORKSHOP_INFO.hours}
              </span>
              <span className="font-semibold text-[#0A0A0B]">
                {WORKSHOP_INFO.ratingSummary}
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl bg-[#ECEFF2]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/workshop-bench.png"
                alt="GAMERZWORKSHOP diagnostics and assembly bench in Gaya"
                className="aspect-[4/3] h-full w-full object-cover"
              />
            </div>
          </div>
        </header>

        {/* 2. 3-COLUMN COVERAGE PILLARS */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, stat, title, detail }) => (
            <div
              key={title}
              className="flex flex-col justify-between rounded-3xl bg-[#F5F6F8] p-8"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm">
                    <Icon className="h-5 w-5 text-[#DC1F3B]" />
                  </div>
                  <span className="font-mono text-[13px] font-bold text-[#0A0A0B] tabular-nums">
                    {stat}
                  </span>
                </div>
                <h2 className="mt-6 text-[20px] font-semibold tracking-[-0.02em] text-[#0A0A0B]">
                  {title}
                </h2>
                <p className="mt-2.5 text-[15px] leading-[1.6] text-[#3F3F46]">
                  {detail}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* 3. INTERACTIVE SERIAL BUILD TRACKER CONSOLE */}
        <section
          id="track"
          className="rounded-3xl bg-[#F5F6F8] p-7 sm:p-10 lg:p-12"
        >
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h2 className="text-[clamp(1.8rem,3vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0A0A0B]">
                Track your build status.
              </h2>
              <p className="mt-2 text-[15.5px] text-[#3F3F46]">
                Enter your serialized build ID—or try a live sample below—to
                inspect assembly and burn-in progress.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[12px] font-medium text-[#52525B]">
                  Try sample:
                </span>
                {Object.keys(SAMPLE_BUILDS).map((id) => {
                  const selected = activeRecord.serial === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => lookupSerial(id)}
                      className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11.5px] font-semibold transition-colors ${
                        selected
                          ? "bg-[#0A0A0B] text-white"
                          : "bg-white text-[#3F3F46] hover:text-[#0A0A0B]"
                      }`}
                    >
                      {id}
                    </button>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                lookupSerial(serialInput);
              }}
              className="flex w-full max-w-md gap-2.5"
            >
              <input
                type="text"
                value={serialInput}
                onChange={(e) => setSerialInput(e.target.value)}
                placeholder="#GW-0942"
                aria-label="Serialized build ID"
                className="h-12 flex-1 rounded-full bg-white px-5 font-mono text-[13.5px] font-medium text-[#0A0A0B] shadow-sm ring-1 ring-[#0A0A0B]/10 placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#0A0A0B]"
              />
              <button
                type="submit"
                className="h-12 shrink-0 cursor-pointer rounded-full bg-[#0A0A0B] px-6 text-[14px] font-semibold text-white transition-transform hover:scale-[1.02]"
              >
                Track
              </button>
            </form>
          </div>

          {/* Live Status Readout & Smooth Progress Track */}
          <div className="mt-10 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#0A0A0B]/[0.06] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[12px] font-semibold text-[#52525B]">
                  {activeRecord.serial} · {activeRecord.model}
                </p>
                <p className="mt-1 text-[17px] font-semibold text-[#0A0A0B]">
                  {activeRecord.telemetry}
                </p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#DC1F3B]/10 px-3.5 py-1.5 font-mono text-[12px] font-semibold text-[#DC1F3B]">
                <span className="h-2 w-2 rounded-full bg-[#DC1F3B]" />
                {activeRecord.statusLabel}
              </span>
            </div>

            {/* Animated Progress Rail */}
            <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEFF2]">
              <motion.div
                initial={false}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-[#DC1F3B]"
              />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TRACK_STAGES.map((stage, idx) => {
                const done = idx < activeRecord.stageIndex;
                const active = idx === activeRecord.stageIndex;
                return (
                  <div
                    key={stage.num}
                    className={`rounded-xl p-4 transition-colors ${
                      active
                        ? "bg-[#F5F6F8] ring-1 ring-[#0A0A0B]/12"
                        : "bg-transparent"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-[12px] font-bold ${
                          active
                            ? "text-[#DC1F3B]"
                            : done
                              ? "text-[#0A0A0B]"
                              : "text-[#A1A1AA]"
                        }`}
                      >
                        {stage.num}
                      </span>
                      {done ? (
                        <Check className="h-4 w-4 text-[#0A0A0B]" />
                      ) : (
                        <span
                          className={`h-2 w-2 rounded-full ${
                            active ? "bg-[#DC1F3B]" : "bg-[#0A0A0B]/15"
                          }`}
                        />
                      )}
                    </div>
                    <p
                      className={`mt-2.5 text-[15px] font-semibold ${
                        idx <= activeRecord.stageIndex
                          ? "text-[#0A0A0B]"
                          : "text-[#71717A]"
                      }`}
                    >
                      {stage.label}
                    </p>
                    <p className="mt-0.5 text-[13px] text-[#52525B]">
                      {stage.note}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. CATEGORY-FILTERED FAQ & WORKSHOP LOCATION */}
        <section
          id="faq"
          className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16"
        >
          <div className="lg:col-span-4">
            <h2 className="text-[clamp(1.9rem,3vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0A0A0B]">
              Frequently asked questions.
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.6] text-[#3F3F46]">
              Straight answers on crating, 24-hour testing, upgrades, and
              warranty claims.
            </p>

            {/* Category Filter Pills */}
            <div className="mt-6 flex flex-wrap gap-1.5">
              {FAQ_CATEGORIES.map((cat) => {
                const active = faqCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFaqCategory(cat)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                      active
                        ? "bg-[#0A0A0B] text-white"
                        : "bg-[#F3F4F6] text-[#3F3F46] hover:text-[#0A0A0B]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="mt-9 space-y-3 border-t border-[#0A0A0B]/10 pt-6 text-[14px] text-[#3F3F46]">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#DC1F3B]" />
                <span>{WORKSHOP_INFO.address}</span>
              </p>
              <a
                href={`https://wa.me/${WORKSHOP_INFO.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 border-b border-[#0A0A0B]/35 pb-0.5 font-semibold text-[#0A0A0B] hover:border-[#DC1F3B] hover:text-[#DC1F3B]"
              >
                Ask our workshop directly
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="divide-y divide-[#0A0A0B]/12 border-y border-[#0A0A0B]/12 lg:col-span-8">
            {visibleFaqs.map((item) => {
              const isOpen = openFaq === item.q;
              return (
                <div key={item.q} className="py-5 sm:py-6">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? "" : item.q)}
                    className="flex w-full cursor-pointer items-center justify-between gap-6 text-left"
                  >
                    <div>
                      <span className="text-[11.5px] font-semibold text-[#DC1F3B]">
                        {item.category}
                      </span>
                      <p className="mt-0.5 text-[17.5px] font-semibold leading-snug text-[#0A0A0B]">
                        {item.q}
                      </p>
                    </div>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                        isOpen
                          ? "bg-[#0A0A0B] text-white"
                          : "bg-[#F3F4F6] text-[#0A0A0B]"
                      }`}
                    >
                      <Plus
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isOpen ? "rotate-45" : ""
                        }`}
                      />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[64ch] pt-3.5 text-[15px] leading-[1.65] text-[#3F3F46]">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 5. CLOSING CONCIERGE BANNER */}
      <footer className="bg-[#0A0A0B] py-16 text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-6 md:px-10 lg:flex-row lg:items-center lg:px-12">
          <div>
            <h2 className="text-[clamp(1.8rem,3vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
              Still have a question about your build?
            </h2>
            <p className="mt-2 text-[15px] text-[#D4D4D8]">
              {WORKSHOP_INFO.phoneDisplay} · {WORKSHOP_INFO.hours}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`https://wa.me/${WORKSHOP_INFO.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-[14px] font-semibold text-[#0A0A0B] transition-transform hover:scale-[1.02]"
            >
              <MessageCircle className="h-4 w-4" />
              Message on WhatsApp
            </a>
            <Link
              href="/configurator"
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-6 text-[14px] font-medium text-white transition-colors hover:border-white hover:bg-white/10"
            >
              Configure a build
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
