"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { RotateCcw, RotateCw } from "lucide-react";
import { WorkstationModel } from "./WorkstationModel";

export type Hero3DInspectMode = "assembled" | "exploded" | "gpu" | "cables";

const MODE_PROGRESS: Record<Hero3DInspectMode, number> = {
  assembled: 0.0,
  exploded: 0.24,
  gpu: 0.44,
  cables: 0.72,
};

function SmoothProgressModel({
  targetProgress,
}: {
  targetProgress: number;
}) {
  const progressRef = useRef(0);

  useFrame((_, delta) => {
    const step = 1 - Math.exp(-delta * 4.5);
    progressRef.current += (targetProgress - progressRef.current) * step;
  });

  return <WorkstationModel mode="exploded" scrollProgressRef={progressRef} />;
}

export function StudioHero3DStage({
  inspectMode,
}: {
  inspectMode: Hero3DInspectMode;
}) {
  const targetProgress = MODE_PROGRESS[inspectMode];
  const [mounted, setMounted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const orbitRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const rotateBy = (deltaAzimuth: number) => {
    const controls = orbitRef.current;
    if (!controls) return;
    controls.setAzimuthalAngle(controls.getAzimuthalAngle() + deltaAzimuth);
    controls.update();
  };

  if (!mounted) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/pc-apex.png"
          alt="GAMERZWORKSHOP Custom PC"
          className="h-[340px] w-auto object-contain drop-shadow-[0_28px_48px_rgba(14,15,18,0.16)] sm:h-[420px]"
        />
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D custom PC model"
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [3.65, 0.9, 3.65], fov: 37 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        {/* Bright Architectural Studio Lighting */}
        <ambientLight intensity={1.15} color="#ffffff" />
        <directionalLight position={[4, 6, 5]} intensity={2.4} color="#ffffff" />
        <directionalLight position={[-4, 3, -3]} intensity={1.35} color="#f1f5f9" />
        <pointLight
          position={[0.6, 0.4, 2.2]}
          intensity={1.4}
          color="#ffffff"
          distance={6}
        />
        <pointLight
          position={[-2.0, 0.6, 1.2]}
          intensity={0.65}
          color="#e60000"
          distance={5}
        />

        <Suspense fallback={null}>
          <group position={[0, -0.24, 0]}>
            <SmoothProgressModel targetProgress={targetProgress} />
            <ContactShadows
              position={[0, -1.08, 0]}
              opacity={0.34}
              scale={6.2}
              blur={2.4}
              far={2.6}
            />
          </group>
        </Suspense>

        <OrbitControls
          ref={orbitRef}
          enableZoom={false}
          enablePan={false}
          autoRotate={!reducedMotion && inspectMode === "assembled"}
          autoRotateSpeed={0.9}
          minPolarAngle={Math.PI / 3.3}
          maxPolarAngle={Math.PI / 1.85}
        />
      </Canvas>

      {/* Single-pointer & keyboard accessible 3D orbit controls (WCAG 2.2 AA) */}
      <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full border border-[#0E0F12]/10 bg-white/90 p-1 shadow-sm backdrop-blur-md">
        <button
          type="button"
          onClick={() => rotateBy(-Math.PI / 4)}
          aria-label="Rotate 3D rig left"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#0E0F12] transition-colors hover:bg-[#0E0F12]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E0F12]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <span className="inline-flex items-center gap-1.5 px-1.5 font-mono text-[11px] text-[#3F3F46]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
          <span>Live 3D · Drag or tap</span>
        </span>
        <button
          type="button"
          onClick={() => rotateBy(Math.PI / 4)}
          aria-label="Rotate 3D rig right"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#0E0F12] transition-colors hover:bg-[#0E0F12]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E0F12]"
        >
          <RotateCw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
