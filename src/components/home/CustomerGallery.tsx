"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Star, Copy } from "lucide-react";
import { CUSTOMER_BUILDS } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export function CustomerGallery() {
  const router = useRouter();
  const { loadCustomIds } = useStore();

  return (
    <section
      id="customer-builds"
      className="mx-auto max-w-[1440px] px-4 py-24 sm:px-6 lg:px-10"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-cyan-400">
            VERIFIED BUILDS IN THE WILD
          </span>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Built by Us. Pushed to the Limit by You.
          </h2>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#12161D] px-4 py-2 font-mono text-xs text-slate-300">
          <div className="flex text-cyan-400">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-cyan-400" />
            ))}
          </div>
          <span>4.98 / 5.0 (420+ DELIVERED RIGS)</span>
        </div>
      </div>

      {/* 3-Column Customer Gallery */}
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {CUSTOMER_BUILDS.map((b) => (
          <article
            key={b.id}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#12161D] transition hover:border-cyan-400/40"
          >
            <div className="relative h-72 overflow-hidden bg-[#0B0D10]">
              <img
                src={b.image}
                alt={b.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              {/* Hover reveal overlay with specs + Clone This Build */}
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/70 to-transparent p-5 opacity-95 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                <div className="font-mono text-xs text-cyan-300">{b.specs}</div>
                <button
                  type="button"
                  onClick={() => {
                    loadCustomIds(b.partIds);
                    router.push("/configurator");
                  }}
                  className="mt-3 inline-flex w-fit items-center gap-2 rounded-lg bg-cyan-400 px-3.5 py-2 font-mono text-xs font-semibold text-[#0B0D10] transition hover:bg-cyan-300"
                >
                  <Copy className="h-3.5 w-3.5" /> Clone This Build
                </button>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-white">
                    {b.title}
                  </h3>
                  <div className="flex gap-0.5 text-cyan-400">
                    {[...Array(b.rating)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-cyan-400" />
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  &ldquo;{b.quote}&rdquo;
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                <div>
                  <div className="text-xs font-semibold text-white">{b.owner}</div>
                  <div className="font-mono text-[11px] text-slate-400">{b.role}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    loadCustomIds(b.partIds);
                    router.push("/configurator");
                  }}
                  className="font-mono text-xs text-cyan-400 hover:underline sm:hidden"
                >
                  Clone Build →
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
