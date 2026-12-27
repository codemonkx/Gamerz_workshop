import React from "react";
import { ShieldCheck, Box, Cpu, Activity } from "lucide-react";

export function ProofBento() {
  return (
    <section className="border-y border-white/[0.06] bg-[#0B0D10] py-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <span className="font-mono text-xs uppercase tracking-widest text-cyan-400">
            ENGINEERING & BENCHMARK PROOF
          </span>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Validated on the Bench. Guaranteed in Transit.
          </h2>
        </div>

        {/* Asymmetric 4-Card Dark-Mode Bento Grid */}
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {/* Card 1 (Large): 24-Hour Thermal & Stability Burn-In */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#12161D] p-6 md:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-cyan-400">
                  <Activity className="h-4 w-4" /> THERMAL TELEMETRY LOG
                </div>
                <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                  24-Hour Thermal &amp; Stability Burn-In
                </h3>
                <p className="mt-1.5 text-sm text-slate-400">
                  Every PC runs Prime95 and FurMark before it leaves our bench.
                </p>
              </div>
              <div className="flex gap-5 rounded-xl border border-white/[0.08] bg-[#0B0D10] px-4 py-2.5">
                <div>
                  <div className="font-mono text-[10px] text-slate-400">CPU PEAK</div>
                  <div className="font-mono text-lg font-bold text-cyan-400">57.4°C</div>
                </div>
                <div>
                  <div className="font-mono text-[10px] text-slate-400">GPU PEAK</div>
                  <div className="font-mono text-lg font-bold text-emerald-400">54.8°C</div>
                </div>
                <div>
                  <div className="font-mono text-[10px] text-slate-400">WHEA ERR</div>
                  <div className="font-mono text-lg font-bold text-white">0</div>
                </div>
              </div>
            </div>

            {/* Clean Dual-Curve SVG Thermal Burn-In Graph */}
            <div className="mt-6 rounded-xl border border-white/[0.06] bg-[#0B0D10] p-4">
              <svg
                viewBox="0 0 640 150"
                className="h-36 w-full overflow-visible"
                role="img"
                aria-label="24 hour Prime95 and FurMark steady-state thermal curves"
              >
                {/* Horizontal grid lines */}
                <line x1="0" y1="30" x2="640" y2="30" stroke="rgba(255,255,255,0.06)" />
                <line x1="0" y1="75" x2="640" y2="75" stroke="rgba(255,255,255,0.06)" />
                <line x1="0" y1="120" x2="640" y2="120" stroke="rgba(255,255,255,0.06)" />
                <text x="4" y="25" fill="#64748b" fontSize="10" fontFamily="monospace">80°C THROTTLE LINE</text>
                <text x="4" y="70" fill="#22d3ee" fontSize="10" fontFamily="monospace">57°C CPU STEADY</text>
                <text x="4" y="114" fill="#34d399" fontSize="10" fontFamily="monospace">55°C GPU STEADY</text>
                {/* Prime95 CPU curve */}
                <path
                  d="M 10 125 C 70 110, 110 74, 180 72 C 290 70, 420 71, 630 69"
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="2.5"
                />
                {/* FurMark GPU curve */}
                <path
                  d="M 10 132 C 80 122, 130 92, 200 88 C 330 87, 460 88, 630 86"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="2.5"
                />
                {/* End telemetry marker dots */}
                <circle cx="630" cy="69" r="4" fill="#22d3ee" />
                <circle cx="630" cy="86" r="4" fill="#34d399" />
              </svg>
              <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
                <span>00:00 COLD START</span>
                <span>06:00 LOOP SATURATION</span>
                <span>12:00 SUSTAINED AVX</span>
                <span>24:00 PASS SIGNED</span>
              </div>
            </div>
          </div>

          {/* Card 2 (Medium): Instapak Foam Protection */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#12161D] p-6">
            <div>
              <div className="flex items-center justify-between">
                <Box className="h-6 w-6 text-cyan-400" />
                <span className="rounded border border-white/10 bg-[#0B0D10] px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
                  INTERNAL MOLD
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-white">
                Instapak Foam Protection
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Zero GPU sag in transit. Arrives intact, guaranteed.
              </p>
            </div>
            <div className="mt-6 border-t border-white/[0.06] pt-4 font-mono text-xs text-slate-400">
              CONFORMAL INTERNAL CAVITY + DOUBLE-WALL CRATE
            </div>
          </div>

          {/* Card 3 (Medium): Clean OS, Ready to Run */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#12161D] p-6">
            <div>
              <div className="flex items-center justify-between">
                <Cpu className="h-6 w-6 text-cyan-400" />
                <span className="rounded border border-white/10 bg-[#0B0D10] px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                  0 BLOATWARE
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-white">
                Clean OS, Ready to Run
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                BIOS updated, XMP/EXPO enabled, latest drivers installed. Zero bloatware.
              </p>
            </div>
            <div className="mt-6 border-t border-white/[0.06] pt-4 font-mono text-xs text-slate-400">
              CUSTOM FAN CURVES · SIGNED DRIVER DISK IMAGE
            </div>
          </div>

          {/* Card 4 (Wide): 3-Year Parts & Labor Warranty */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#12161D] p-6 sm:flex-row sm:items-center md:col-span-2">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs text-cyan-400">
                <ShieldCheck className="h-4 w-4" /> LIFETIME ENGINEER ACCESS
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                3-Year Parts &amp; Labor Warranty
              </h3>
              <p className="mt-1.5 text-sm text-slate-400">
                Direct support from the actual technicians who built your machine.
              </p>
            </div>
            <div className="grid shrink-0 grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/[0.06] bg-[#0B0D10] px-4 py-3 text-center">
                <div className="font-mono text-lg font-bold text-white">36 MO</div>
                <div className="font-mono text-[10px] text-slate-400">PARTS & LABOR</div>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-[#0B0D10] px-4 py-3 text-center">
                <div className="font-mono text-lg font-bold text-cyan-400">24/7</div>
                <div className="font-mono text-[10px] text-slate-400">BUILDER DESK</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
