import React from "react";
import { Link } from "next-view-transitions";
import { WORKSHOP_INFO } from "@/lib/workshop";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[#0E0F12]/[0.08] bg-white/50 backdrop-blur-xl">
      <div className="mx-auto max-w-[1380px] px-5 py-16 sm:px-8 lg:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link
              href="/"
              className="flex items-center gap-2 text-sm font-semibold tracking-[0.2em] text-[#0E0F12]"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#E60000]" />
              {WORKSHOP_INFO.name}
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#52525B]">
              {WORKSHOP_INFO.address}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F2229]">
              Studio
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#4A656E]">
              <li>
                <Link href="/configurator" className="hover:text-[#0D9488]">
                  Configurator
                </Link>
              </li>
              <li>
                <Link href="/prebuilds" className="hover:text-[#0E0F12]">
                  Prebuilds
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-[#0D9488]">
                  Client Builds
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F2229]">
              Engineering
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#4A656E]">
              <li>
                <Link href="/process" className="hover:text-[#0D9488]">
                  Craftsmanship
                </Link>
              </li>
              <li>
                <Link href="/process#warranty" className="hover:text-[#0D9488]">
                  3-Year Warranty
                </Link>
              </li>
              <li>
                <Link href="/support#consult" className="hover:text-[#0D9488]">
                  Consultation
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F2229]">
              Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#4A656E]">
              <li>
                <Link href="/support" className="hover:text-[#0D9488]">
                  Order Tracker
                </Link>
              </li>
              <li>
                <Link href="/support#faq" className="hover:text-[#0D9488]">
                  FAQ
                </Link>
              </li>
              <li className="text-[#52525B]">{WORKSHOP_INFO.phoneDisplay}</li>
              <li className="text-[#52525B]">{WORKSHOP_INFO.hours}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#0E0F12]/[0.08] pt-6 text-xs text-[#52525B] sm:flex-row sm:items-center">
          <span>© 2026 {WORKSHOP_INFO.name}. Individually serialized builds.</span>
          <span className="font-mono text-[#0D9488]">
            24H STRESS TESTED · INSURED SHIPPING
          </span>
        </div>
      </div>
    </footer>
  );
}
