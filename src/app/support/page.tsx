"use client";

import { useState } from "react";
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
  "Parts Allocated",
  "In Assembly",
  "24h Burn-In",
  "Shipped",
];

export default function SupportPage() {
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [serial, setSerial] = useState("#GW-0942");
  const [tracked, setTracked] = useState(true);

  return (
    <div className="studio-cyclorama min-h-screen pb-20 pt-28 text-[#0E0F12] lg:pt-32">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-10 px-6 md:px-10 lg:px-12">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
            CONCIERGE SUPPORT // 3-YEAR COVERAGE
          </p>
          <h1 className="font-display text-[32px] font-extrabold leading-[1.04] tracking-[-0.02em] text-[#0E0F12] sm:text-[42px]">
            BUILT TO LAST. BACKED FOR LIFE.
          </h1>
        </div>

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Column: 3 Support Cards */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="rounded-2xl border border-[#0E0F12]/[0.08] bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[16px] font-bold text-[#0E0F12]">
                  3-Year Zero-Downtime Warranty
                </h2>
                <span className="font-mono text-[10px] font-bold text-[#E60000]">
                  INCLUDED
                </span>
              </div>
              <p className="mt-2 text-[13px] leading-[1.55] text-[#52525B]">
                Full parts &amp; labor coverage with cross-shipped advance
                component replacement and prepaid insured return transit.
              </p>
            </div>

            <div className="rounded-2xl border border-[#0E0F12]/[0.08] bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[16px] font-bold text-[#0E0F12]">
                  1-on-1 Engineer Diagnostics
                </h2>
                <span className="font-mono text-[10px] font-bold text-[#52525B]">
                  DIRECT LINE
                </span>
              </div>
              <p className="mt-2 text-[13px] leading-[1.55] text-[#52525B]">
                Speak directly with our Gaya workshop engineers for custom build
                consultations, diagnostics, and warranty support.
              </p>
              <div className="mt-4 space-y-1.5 border-t border-[#0E0F12]/[0.08] pt-3 font-mono text-[11px] text-[#52525B]">
                <p className="text-[#0E0F12] font-semibold">
                  {WORKSHOP_INFO.address}
                </p>
                <p>{WORKSHOP_INFO.hours}</p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={WORKSHOP_INFO.phoneHref}
                    className="font-bold text-[#0E0F12] underline decoration-[#E60000]/40 underline-offset-4 hover:decoration-[#E60000]"
                  >
                    Call {WORKSHOP_INFO.phoneDisplay}
                  </a>
                  <a
                    href={`https://wa.me/${WORKSHOP_INFO.whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-[#E60000] hover:underline"
                  >
                    WhatsApp Support →
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border-[1.5px] border-[#0E0F12] bg-white p-6">
              <h2 className="text-[16px] font-bold text-[#0E0F12]">
                Track Your Build Status
              </h2>
              <p className="mt-1.5 text-[13px] leading-[1.5] text-[#52525B]">
                Enter your serialized build ID to inspect assembly milestones,
                24h burn-in progress, and freight telemetry.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setTracked(true);
                }}
                className="mt-4 flex gap-2.5"
              >
                <input
                  type="text"
                  value={serial}
                  onChange={(e) => setSerial(e.target.value)}
                  placeholder="#GW-XXXX"
                  className="h-11 flex-1 rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-4 font-mono text-[13px] font-medium text-[#0E0F12] focus:border-[#0E0F12] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-11 rounded-xl bg-[#0E0F12] px-5 text-[13px] font-semibold text-white transition-transform hover:scale-[1.02]"
                >
                  Track →
                </button>
              </form>

              {tracked && (
                <div className="mt-5 border-t border-[#0E0F12]/[0.08] pt-4">
                  <div className="mb-2 flex items-center justify-between font-mono text-[10px]">
                    <span className="font-bold text-[#0E0F12]">
                      UNIT {serial || "#GW-0942"} · STAGE 03 OF 04
                    </span>
                    <span className="font-bold text-[#E60000]">
                      24H BURN-IN ACTIVE
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F4F4F5]">
                    <div className="h-full w-3/4 rounded-full bg-[#E60000]" />
                  </div>
                  <div className="mt-2 grid grid-cols-4 gap-1 font-mono text-[10px] text-[#52525B]">
                    {TRACK_STAGES.map((st, idx) => (
                      <span
                        key={st}
                        className={
                          idx <= 2 ? "font-bold text-[#0E0F12]" : "text-[#A1A1AA]"
                        }
                      >
                        {st}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: 5-Item FAQ Accordion */}
          <div className="rounded-2xl border border-[#0E0F12]/[0.08] bg-white px-6 py-2 sm:px-8 lg:col-span-7">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`border-b border-[#0E0F12]/[0.08] py-5 last:border-b-0 ${
                    isOpen ? "border-l-2 border-l-[#E60000] pl-4" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span
                      className={`text-[15px] ${
                        isOpen
                          ? "font-bold text-[#0E0F12]"
                          : "font-semibold text-[#0E0F12]"
                      }`}
                    >
                      {item.q}
                    </span>
                    <span
                      className={`font-mono text-[16px] font-bold ${
                        isOpen ? "text-[#E60000]" : "text-[#71717A]"
                      }`}
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-[13px] leading-[1.55] text-[#52525B]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
