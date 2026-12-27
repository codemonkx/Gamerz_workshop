"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Box, Sparkles } from "lucide-react";

const WorkstationModel = dynamic(
  () => import("./WorkstationModel").then((m) => m.WorkstationModel),
  { ssr: false }
);

export function Hero3DCanvas() {
  const [isDesktop, setIsDesktop] = useState(false);
  const [viewMode, setViewMode] = useState<"studio" | "webgl">("studio");
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, scrollZoom: 1 });
  const progressRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);

    const onScroll = () => {
      const h = window.innerHeight || 900;
      const p = Math.max(0, Math.min(1, window.scrollY / (h * 0.65)));
      progressRef.current = p;
      setTilt((prev) => ({ ...prev, scrollZoom: 1 + p * 0.08 }));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      mq.removeEventListener("change", update);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!isDesktop) {
    return (
      <div className="relative mx-auto mt-6 w-full max-w-md">
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#12161D] p-2 shadow-2xl">
          <img
            src="/images/hero-rig.webp"
            alt="Custom liquid-cooled obsidian workstation PC"
            className="h-auto w-full rounded-xl object-cover"
          />
          <div className="mt-2 flex items-center justify-between px-2 py-1 font-mono text-[11px] text-slate-400">
            <span>MONOLITH STUDIO · SERIES 01</span>
            <span className="text-cyan-400">56°C LOAD</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onMouseMove={(e) => {
        if (viewMode !== "studio") return;
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt((prev) => ({
          ...prev,
          rx: Number((-ny * 6.5).toFixed(2)),
          ry: Number((nx * 8.5).toFixed(2)),
        }));
      }}
      onMouseLeave={() =>
        setTilt((prev) => ({ ...prev, rx: 0, ry: 0 }))
      }
      className="relative mx-auto mt-8 w-full max-w-[1040px]"
    >
      {/* Atmospheric glow matching FigCraft studio stage */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-6 rounded-full bg-cyan-500/10 blur-[100px]"
      />

      <div className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0F131A] shadow-[0_32px_90px_rgba(0,0,0,0.75)]">
        {/* Mode Switcher Bar inside Hero Stage */}
        <div className="absolute left-5 top-5 z-20 flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0B0D10]/85 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setViewMode("studio")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium transition ${
              viewMode === "studio"
                ? "bg-cyan-400 text-[#0B0D10]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Sparkles className="h-3 w-3" />
            Studio 3D Render
          </button>
          <button
            type="button"
            onClick={() => setViewMode("webgl")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium transition ${
              viewMode === "webgl"
                ? "bg-cyan-400 text-[#0B0D10]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Box className="h-3 w-3" />
            Interactive CAD GLB
          </button>
        </div>

        {/* Live telemetry pill top-right */}
        <div className="pointer-events-none absolute right-5 top-5 z-20 rounded-full border border-white/10 bg-[#0B0D10]/85 px-3.5 py-1.5 font-mono text-[11px] text-cyan-300 backdrop-blur-md">
          ANODIZED CHASSIS · 56°C PEAK · 25 dBA
        </div>

        {viewMode === "studio" ? (
          <div
            className="relative flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-b from-[#121720] to-[#0B0D10]"
            style={{ perspective: "1500px" }}
          >
            <img
              src="/images/hero-rig.webp"
              alt="GamerzWorkshop flagship dark studio liquid-cooled PC"
              className="h-full w-full object-cover transition-transform duration-300 ease-out will-change-transform"
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.scrollZoom})`,
              }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D10]/65 via-transparent to-transparent"
            />
            <div className="pointer-events-none absolute bottom-4 right-5 rounded-full border border-white/10 bg-[#0B0D10]/80 px-3 py-1 font-mono text-[10px] text-slate-300 backdrop-blur">
              MOVE CURSOR TO TILT · SCROLL TO DIVE INTO 3D CHAMBERS
            </div>
          </div>
        ) : (
          <div className="relative h-[520px] w-full">
            <Canvas
              dpr={[1, 1.75]}
              camera={{ position: [2.75, 0.55, 2.75], fov: 36 }}
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: "high-performance",
              }}
            >
              <ambientLight intensity={0.75} />
              <directionalLight position={[4, 6, 4]} intensity={2.2} color="#f8fafc" />
              <directionalLight position={[-4, 2, -3]} intensity={1.5} color="#22d3ee" />
              <pointLight
                position={[0.4, 0.2, 1.8]}
                intensity={1.8}
                color="#38bdf8"
                distance={5}
              />

              <Suspense fallback={null}>
                <WorkstationModel mode="hero" scrollProgressRef={progressRef} />
                <ContactShadows
                  position={[0, -1.08, 0]}
                  opacity={0.55}
                  scale={6}
                  blur={2.4}
                  far={2.4}
                />
              </Suspense>

              <OrbitControls
                enableZoom={false}
                enablePan={false}
                minPolarAngle={Math.PI / 3.1}
                maxPolarAngle={Math.PI / 1.9}
              />
            </Canvas>
            <div className="pointer-events-none absolute bottom-4 right-5 rounded-full border border-white/10 bg-[#0B0D10]/85 px-3 py-1 font-mono text-[10px] text-cyan-300 backdrop-blur">
              DRAG TO ORBIT · DRACO .GLB CAD MODEL
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
