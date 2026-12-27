"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

interface PCExplodeCanvasProps {
  progress: MotionValue<number>;
  reducedMotion?: boolean;
  basePath?: string;
  totalFrames?: number;
  filePrefix?: string;
  fileExt?: string;
  fallbackStartSrc?: string;
  fallbackEndSrc?: string;
  className?: string;
}

function padFrameNumber(num: number, digits = 3): string {
  return String(num).padStart(digits, "0");
}

export function PCExplodeCanvas({
  progress,
  reducedMotion = false,
  basePath = "/frames/pc-explode",
  totalFrames = 75,
  filePrefix = "frame_",
  fileExt = ".webp",
  fallbackStartSrc = "/images/pc-apex.png",
  fallbackEndSrc = "/images/pc-exploded.png",
  className = "",
}: PCExplodeCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<Array<HTMLImageElement | null>>(
    Array.from({ length: totalFrames }, () => null)
  );
  const rafRef = useRef<number | null>(null);
  const lastDrawnIndexRef = useRef<number>(0);

  // "checking" -> "ready" (frames exist) | "fallback" (no extracted frames yet)
  const [status, setStatus] = useState<"checking" | "ready" | "fallback">(
    "checking"
  );

  // Weighted spring smoothing for heavy, cinematic scrubbing in both directions
  const smoothProgress = useSpring(progress, {
    stiffness: 55,
    damping: 24,
    mass: 0.7,
  });

  // Fallback crossfade transforms when .webp frames are not yet present
  const fallbackStartOpacity = useTransform(
    smoothProgress,
    [0, 0.25, 0.75, 1],
    [1, 1, 0, 0]
  );
  const fallbackEndOpacity = useTransform(
    smoothProgress,
    [0, 0.25, 0.75, 1],
    [0, 0, 1, 1]
  );

  const drawFrame = useCallback(
    (requestedIndex: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const clamped = Math.max(0, Math.min(totalFrames - 1, requestedIndex));
      let img = imagesRef.current[clamped];

      // If target frame is still decoding, fall back to nearest loaded frame
      if (!img || !img.complete || img.naturalWidth === 0) {
        for (let offset = 1; offset < totalFrames; offset++) {
          const prev = imagesRef.current[clamped - offset];
          if (prev && prev.complete && prev.naturalWidth > 0) {
            img = prev;
            break;
          }
          const next = imagesRef.current[clamped + offset];
          if (next && next.complete && next.naturalWidth > 0) {
            img = next;
            break;
          }
        }
      }

      if (!img || !img.complete || img.naturalWidth === 0) return;

      const cw = canvas.width;
      const ch = canvas.height;
      if (cw === 0 || ch === 0) return;

      ctx.clearRect(0, 0, cw, ch);

      // Object-contain math so the PC never stretches, blurs, or clips
      const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const offsetX = (cw - drawW) / 2;
      const offsetY = (ch - drawH) / 2;

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      lastDrawnIndexRef.current = clamped;
    },
    [totalFrames]
  );

  // Sync canvas backing dimensions with devicePixelRatio on resize
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      if (status === "ready") {
        drawFrame(lastDrawnIndexRef.current);
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    return () => ro.disconnect();
  }, [drawFrame, status]);

  // Progressive preloading: load frame_001 immediately, then preload 2..totalFrames
  useEffect(() => {
    let cancelled = false;
    imagesRef.current = Array.from({ length: totalFrames }, () => null);

    const buildSrc = (idx: number) =>
      `${basePath}/${filePrefix}${padFrameNumber(idx + 1)}${fileExt}`;

    const firstImg = new Image();
    firstImg.decoding = "async";
    firstImg.onload = () => {
      if (cancelled) return;
      imagesRef.current[0] = firstImg;
      setStatus("ready");
      drawFrame(0);

      // Preload remaining frames in background
      for (let i = 1; i < totalFrames; i++) {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (!cancelled) {
            imagesRef.current[i] = img;
          }
        };
        img.src = buildSrc(i);
      }
    };
    firstImg.onerror = () => {
      if (!cancelled) {
        setStatus("fallback");
      }
    };
    firstImg.src = buildSrc(0);

    return () => {
      cancelled = true;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [basePath, drawFrame, fileExt, filePrefix, totalFrames]);

  const activeProgress = reducedMotion ? progress : smoothProgress;

  // Scrub frame smoothly on scroll-driven progress changes
  useMotionValueEvent(activeProgress, "change", (latest) => {
    if (status !== "ready") return;
    const clamped = Math.max(0, Math.min(1, latest));
    const frameIndex = Math.round(clamped * (totalFrames - 1));
    if (frameIndex === lastDrawnIndexRef.current) return;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(() => {
      drawFrame(frameIndex);
    });
  });

  return (
    <div
      ref={containerRef}
      className={`relative flex h-full w-full items-center justify-center ${className}`}
    >
      {/* Retina <canvas> scrubber (visible once frame_001.webp loads) */}
      <canvas
        ref={canvasRef}
        aria-label="Interactive exploded PC sequence"
        className={`h-full w-full transition-opacity duration-300 ${
          status === "ready" ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Graceful static fallback while loading or before frames are extracted */}
      {status !== "ready" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <motion.div
            style={{ opacity: fallbackStartOpacity }}
            className="absolute inset-0 will-change-transform"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fallbackStartSrc}
              alt="GAMERZWORKSHOP Apex 4K Ultra Custom PC"
              loading="eager"
              decoding="async"
              className="h-full w-full object-contain drop-shadow-[0_32px_52px_rgba(10,10,10,0.16)]"
            />
          </motion.div>

          <motion.div
            style={{ opacity: fallbackEndOpacity }}
            className="absolute inset-0 will-change-transform"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fallbackEndSrc}
              alt="Exploded 3D Custom PC Architecture"
              loading="eager"
              decoding="async"
              className="h-full w-full object-contain drop-shadow-[0_32px_52px_rgba(10,10,10,0.14)]"
            />
          </motion.div>
        </div>
      )}
    </div>
  );
}
