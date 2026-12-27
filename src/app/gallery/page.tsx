"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import {
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  type GalleryCategory,
} from "@/data/gallery";

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const visibleItems = useMemo(() => {
    if (activeCategory === "All") return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const activeItem =
    lightboxIdx !== null ? visibleItems[lightboxIdx] ?? null : null;

  const goPrev = useCallback(() => {
    setLightboxIdx((prev) => {
      if (prev === null || visibleItems.length === 0) return null;
      return (prev - 1 + visibleItems.length) % visibleItems.length;
    });
  }, [visibleItems.length]);

  const goNext = useCallback(() => {
    setLightboxIdx((prev) => {
      if (prev === null || visibleItems.length === 0) return null;
      return (prev + 1) % visibleItems.length;
    });
  }, [visibleItems.length]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, goPrev, goNext]);

  return (
    <div className="studio-cyclorama min-h-screen pb-24 pt-28 text-[#0E0F12] lg:pt-32">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-10 px-6 md:px-10 lg:px-12">
        {/* Header & Category Filter Pills */}
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
              CLIENT ARCHIVE // SERIALIZED UNITS
            </p>
            <h1 className="font-display text-[32px] font-extrabold leading-[1.04] tracking-[-0.02em] text-[#0E0F12] sm:text-[42px]">
              THE WORKSHOP GALLERY
            </h1>
            <p className="mt-1 max-w-xl text-[14px] text-[#52525B]">
              Real client deliveries, gaming arena stations, and custom desk
              setups photographed before dispatch.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#0E0F12]/10 bg-white/85 p-1 shadow-sm">
            {GALLERY_CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setLightboxIdx(null);
                  }}
                  className={`relative cursor-pointer rounded-full px-4 py-2 text-[12px] font-medium transition-colors ${
                    active
                      ? "text-white"
                      : "text-[#52525B] hover:text-[#0E0F12]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="galleryCatPill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-full bg-[#0E0F12]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Studio Bento / Masonry Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
          {visibleItems.map((item, idx) => (
            <article
              key={item.id}
              onClick={() => setLightboxIdx(idx)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setLightboxIdx(idx);
                }
              }}
              className={`group relative h-[300px] cursor-pointer overflow-hidden rounded-2xl border border-[#0E0F12]/[0.08] bg-white transition-[border-color,box-shadow] duration-300 hover:border-[#0E0F12]/30 hover:shadow-[0_16px_40px_rgba(14,15,18,0.08)] ${item.span}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />

              {/* Top-Right Expand Pill */}
              <div className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#0E0F12]/10 bg-white/90 text-[#0E0F12] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" />
              </div>

              {/* Bottom Tag */}
              <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-md border border-[#0E0F12]/10 bg-white/92 px-2.5 py-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                  <span className="font-mono text-[10px] font-bold text-[#0E0F12]">
                    {item.serial}
                  </span>
                </div>
                <span className="rounded-md bg-[#0E0F12]/85 px-2.5 py-1 font-mono text-[10px] font-semibold text-white">
                  {item.category}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeItem && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0F12]/85 p-4 backdrop-blur-sm sm:p-8"
            onClick={() => setLightboxIdx(null)}
          >
            <motion.div
              role="dialog"
              aria-label={activeItem.alt}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-[24px] border border-white/10 bg-white shadow-2xl"
            >
              {/* Top Bar */}
              <div className="flex items-center justify-between border-b border-[#0E0F12]/10 px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                  <span className="font-mono text-[11px] font-bold text-[#0E0F12]">
                    {activeItem.serial}
                  </span>
                  <span className="rounded-full bg-[#F5F5F7] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#52525B]">
                    {activeItem.category}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-[11px] text-[#52525B]">
                    {String(lightboxIdx + 1).padStart(2, "0")} /{" "}
                    {String(visibleItems.length).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    aria-label="Close lightbox"
                    onClick={() => setLightboxIdx(null)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#0E0F12]/10 text-[#0E0F12] hover:border-[#0E0F12]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Image Stage with Prev/Next */}
              <div className="relative flex max-h-[70vh] items-center justify-center bg-[#F5F5F7] p-4 sm:p-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeItem.src}
                  alt={activeItem.alt}
                  className="max-h-[60vh] w-auto rounded-xl object-contain"
                />

                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={goPrev}
                  className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#0E0F12]/15 bg-white/95 text-[#0E0F12] shadow-md transition-transform hover:scale-105"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={goNext}
                  className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#0E0F12]/15 bg-white/95 text-[#0E0F12] shadow-md transition-transform hover:scale-105"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              {/* Caption Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4">
                <p className="text-[14px] font-semibold text-[#0E0F12]">
                  {activeItem.alt}
                </p>
                <p className="font-mono text-[11px] text-[#52525B]">
                  {activeItem.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
