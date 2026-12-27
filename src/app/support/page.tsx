"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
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

const FAQS = [
  {
    q: "How do you prevent GPU sag during shipping?",
    a: "Every rig ships with custom-molded anti-static expanding Instapak foam locked around the GPU shroud, encased inside a shock-monitored composite crate insured for full replacement value.",
  },
  {
    q: "Do I receive the 24-hour stress test report?",
    a: "Yes. A signed physical telemetry certificate and digital OCCT thermal & acoustic log accompany every serialized machine in the crate.",
  },
  {
    q: "Can I upgrade parts myself without voiding warranty?",
    a: "Absolutely. Upgrading storage, RAM, or GPUs never voids your 3-year coverage on GAMERZWORKSHOP-supplied hardware or workmanship.",
  },
  {
    q: "Do builds support international 100–240V power?",
    a: "Every power supply we install is auto-switching 100–240V 80+ Titanium/Platinum certified and shipped with the matching regional power cable.",
  },
  {
    q: "How do I initiate a warranty claim or RMA?",
    a: "Enter your build serial ID or contact your assigned lead technician directly. We dispatch cross-shipped advance replacement parts with prepaid return transit.",
  },
];

const TRACK_STAGES = [
  { num: "01", label: "Parts Allocated", note: "Checked & serialized" },
  { num: "02", label: "In Assembly", note: "Single-tech build" },
  { num: "03", label: "24h Burn-In", note: "OCCT thermal soak" },
  { num: "04", label: "Shipped", note: "Insured foam crate" },
];

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "3-year warranty",
    detail:
      "Full parts and labor coverage with advance component replacement and prepaid insured return transit.",
  },
  {
    icon: Wrench,
    title: "1-on-1 diagnostics",
    detail:
      "Speak directly with the Gaya workshop engineers who built your rig—no call centers or ticket queues.",
  },
  {
    icon: PackageCheck,
    title: "Insured pan-India freight",
    detail:
      "Internal expanding Instapak foam locks every GPU and cooler in place for full-value transit protection.",
  },
];

export default function SupportPage() {
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [serial, setSerial] = useState("#GW-0942");
  const [trackedSerial, setTrackedSerial] = useState("#GW-0942");

  const activeStageIndex = 2; // Stage 03: 24h Burn-In

  return (
    <div className="min-h-screen bg-white pb-24 pt-28 font-sans text-[#0A0A0B] lg:pt-32">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-16 px-6 md:px-10 lg:gap-20 lg:px-12">
        {/* 1. CLEAN STUDIO HEADER */}
        <header className="flex flex-col items-start justify-between gap-8 border-b border-[#0A0A0B]/10 pb-12 lg:flex-row lg:items-end">
          <div>
            <p className="text-[13px] font-semibold text-[#DC1F3B]">
              Concierge support &amp; 3-year coverage
            </p>
            <h1 className="mt-2 max-w-[18ch] text-[clamp(2.5rem,4.6vw,4.1rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#0A0A0B]">
              Built to last. Backed for life.
            </h1>
            <p className="mt-4 max-w-[54ch] text-[16.5px] leading-[1.6] text-[#3F3F46]">
              Track your serialized build, talk directly with our workshop
              technicians in Gaya, or get instant warranty help.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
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
        </header>

        {/* 2. 3-COLUMN COVERAGE PILLARS */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, detail }) => (
            <div
              key={title}
              className="flex flex-col rounded-2xl bg-[#F5F6F8] p-7"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#0A0A0B] shadow-sm">
                <Icon className="h-5 w-5 text-[#DC1F3B]" />
              </div>
              <h2 className="mt-5 text-[19px] font-semibold tracking-[-0.015em] text-[#0A0A0B]">
                {title}
              </h2>
              <p className="mt-2 text-[14.5px] leading-[1.6] text-[#3F3F46]">
                {detail}
              </p>
            </div>
          ))}
        </section>

        {/* 3. CLEAN SERIAL BUILD TRACKER */}
        <section className="rounded-3xl bg-[#F5F6F8] p-7 sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold tracking-[-0.03em] text-[#0A0A0B]">
                Track your build status.
              </h2>
              <p className="mt-1.5 text-[15px] text-[#3F3F46]">
                Enter your serialized ID to inspect assembly milestones and
                24-hour burn-in progress.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setTrackedSerial(serial.trim() || "#GW-0942");
              }}
              className="flex w-full max-w-md gap-2.5"
            >
              <input
                type="text"
                value={serial}
                onChange={(e) => setSerial(e.target.value)}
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

          <div className="mt-9 border-t border-[#0A0A0B]/10 pt-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[12.5px] font-semibold text-[#0A0A0B]">
                Unit {trackedSerial} · Stage 03 of 04
              </p>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 font-mono text-[11.5px] font-semibold text-[#DC1F3B] shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DC1F3B]" />
                24h burn-in active
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TRACK_STAGES.map((stage, idx) => {
                const done = idx < activeStageIndex;
                const active = idx === activeStageIndex;
                return (
                  <div
                    key={stage.num}
                    className={`rounded-2xl p-5 transition-colors ${
                      active
                        ? "bg-white shadow-sm ring-1 ring-[#0A0A0B]/12"
                        : done
                          ? "bg-white/70"
                          : "bg-white/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-[12px] font-bold ${
                          active
                            ? "text-[#DC1F3B]"
                            : done
                              ? "text-[#0A0A0B]"
                              : "text-[#71717A]"
                        }`}
                      >
                        {stage.num}
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          active
                            ? "bg-[#DC1F3B]"
                            : done
                              ? "bg-[#0A0A0B]"
                              : "bg-[#0A0A0B]/15"
                        }`}
                      />
                    </div>
                    <p
                      className={`mt-3 text-[15.5px] font-semibold ${
                        idx <= activeStageIndex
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

        {/* 4. FAQ & WORKSHOP VISIT SPLIT */}
        <section
          id="faq"
          className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16"
        >
          {/* Left Sticky Context & Address */}
          <div className="lg:col-span-4">
            <h2 className="text-[clamp(1.9rem,3vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0A0A0B]">
              Frequently asked questions.
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.6] text-[#3F3F46]">
              Everything you need to know about crating, stress testing,
              upgrades, and warranty coverage.
            </p>

            <div className="mt-8 space-y-3 border-t border-[#0A0A0B]/10 pt-6 text-[14px] text-[#3F3F46]">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#DC1F3B]" />
                <span>{WORKSHOP_INFO.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#DC1F3B]" />
                <span>{WORKSHOP_INFO.hours}</span>
              </p>
              <a
                href={`https://wa.me/${WORKSHOP_INFO.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1 border-b border-[#0A0A0B]/35 pb-0.5 font-semibold text-[#0A0A0B] hover:border-[#DC1F3B] hover:text-[#DC1F3B]"
              >
                Ask our workshop directly
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Right Open Hairline Accordion */}
          <div className="divide-y divide-[#0A0A0B]/12 border-y border-[#0A0A0B]/12 lg:col-span-8">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-5 sm:py-6">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-6 text-left"
                  >
                    <span className="text-[17px] font-semibold leading-snug text-[#0A0A0B]">
                      {item.q}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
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
    </div>
  );
}
