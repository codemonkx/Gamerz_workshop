"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "next-view-transitions";

export interface HardwareCardProps {
  slug: string;
  id: string;
  name: string;
  price: string;
  badge: string;
  flagship?: boolean;
  image: string;
  specs: string[];
  variant?: "vertical" | "horizontal";
}

export function HardwareCard({
  slug,
  id,
  name,
  price,
  badge,
  flagship = false,
  image,
  specs,
  variant = "vertical",
}: HardwareCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isHorizontal = variant === "horizontal";

  return (
    <motion.div
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.15 }}
      className="h-full"
    >
      <Link
        href={`/prebuilds/${slug}`}
        prefetch={true}
        className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#0E0F12]/20 bg-white shadow-[0_8px_24px_rgba(14,15,18,0.05)] transition-[border-color,box-shadow] duration-300 hover:border-[#0E0F12]/50 hover:shadow-[0_24px_56px_rgba(14,15,18,0.12)] ${
        isHorizontal ? "gap-6 p-5 pb-12 sm:flex-row sm:items-stretch" : "p-6 pb-14"
      }`}
    >
      {isHorizontal ? (
        <>
          {/* Horizontal Left Stage */}
          <div className="flex h-[230px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F8F9FA] p-4 sm:h-[250px] sm:w-[230px]">
            {imgFailed ? (
              <span className="font-mono text-[11px] text-[#52525B]">
                {name}
              </span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={name}
                loading="lazy"
                decoding="async"
                onError={() => setImgFailed(true)}
                style={{ viewTransitionName: `pc-hero-${slug}` }}
                className="h-full max-h-[206px] w-full object-contain drop-shadow-[0_14px_20px_rgba(14,15,18,0.14)]"
              />
            )}
          </div>

          {/* Horizontal Right Details */}
          <div className="flex flex-1 flex-col justify-between gap-4 py-1">
            <CardTop id={id} badge={badge} flagship={flagship} />
            <CardBody name={name} specs={specs} />
            <div className="pt-1">
              <span className="font-sans text-[22px] font-bold tracking-[-0.02em] text-[#0E0F12]">
                {price}
              </span>
            </div>
          </div>
        </>
      ) : (
        <>
          <CardTop id={id} badge={badge} flagship={flagship} />

          {/* Vertical Center Stage */}
          <div className="my-5 flex h-[260px] items-center justify-center overflow-hidden rounded-xl border border-[#0E0F12]/[0.08] bg-gradient-to-b from-[#F4F5F7] to-[#EAECEF] p-4">
            {imgFailed ? (
              <span className="font-mono text-[11px] text-[#52525B]">
                {name}
              </span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={name}
                loading="lazy"
                decoding="async"
                onError={() => setImgFailed(true)}
                style={{ viewTransitionName: `pc-hero-${slug}` }}
                className="h-full max-h-[224px] w-full object-contain drop-shadow-[0_18px_28px_rgba(14,15,18,0.18)]"
              />
            )}
          </div>

          <CardBody name={name} specs={specs} />

          <div className="mt-5 border-t border-[#0E0F12]/10 pt-4">
            <span className="font-sans text-[21px] font-bold tracking-[-0.02em] text-[#0E0F12]">
              {price}
            </span>
          </div>
        </>
      )}

      {/* Sleek Bottom Slide-Up Action Bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-11 translate-y-full items-center justify-center gap-2.5 bg-[#0E0F12] px-5 text-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0">
        <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
        <span className="font-mono text-[11px] font-bold tracking-[0.06em]">
          VIEW FULL SPECS &amp; CUSTOMIZE
        </span>
        <span className="text-[13px] transition-transform duration-300 group-hover:translate-x-1">
          →
        </span>
      </div>
      </Link>
    </motion.div>
  );
}

function CardTop({
  id,
  badge,
  flagship,
}: {
  id: string;
  badge: string;
  flagship: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        {flagship && <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />}
        <span
          className={`font-mono text-[11.5px] font-bold ${
            flagship ? "text-[#0E0F12]" : "text-[#27272A]"
          }`}
        >
          {id}
        </span>
      </div>
      <span
        className={`rounded-md px-2 py-1 font-mono text-[10px] font-bold ${
          flagship
            ? "bg-[#E60000]/[0.08] text-[#E60000]"
            : "bg-[#F4F4F5] font-medium text-[#0E0F12]"
        }`}
      >
        {badge}
      </span>
    </div>
  );
}

function CardBody({ name, specs }: { name: string; specs: string[] }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-sans text-[20px] font-bold tracking-[-0.02em] text-[#0E0F12]">
        {name}
      </h3>
      <div className="font-sans text-[13.5px] font-medium leading-[1.6] text-[#27272A]">
        {specs.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  );
}
