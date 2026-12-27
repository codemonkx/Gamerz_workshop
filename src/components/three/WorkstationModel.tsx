"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smooth(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

interface WorkstationModelProps {
  mode: "hero" | "exploded";
  scrollProgressRef?: React.MutableRefObject<number>;
}

export function WorkstationModel({
  mode,
  scrollProgressRef,
}: WorkstationModelProps) {
  const gltf = useLoader(GLTFLoader, "/models/custom-pc-draco.glb", (loader) => {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("/draco/");
    loader.setDRACOLoader(dracoLoader);
  });

  // Clone scene graph per Canvas instance so Hero and Section 2 remain independent
  const { clonedScene, parts, originals, materials } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const map: Record<string, THREE.Object3D> = {};
    const orig: Record<string, THREE.Vector3> = {};
    const mats: Record<string, THREE.MeshStandardMaterial[]> = {};

    clone.traverse((obj) => {
      if (obj.name) {
        map[obj.name] = obj;
        orig[obj.name] = obj.position.clone();
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const srcMat = mesh.material as THREE.MeshStandardMaterial;
        const clonedMat = srcMat.clone();
        mesh.material = clonedMat;
        const parentName = mesh.parent?.name || mesh.name || "other";
        if (!mats[parentName]) mats[parentName] = [];
        mats[parentName].push(clonedMat);
      }
    });

    return {
      clonedScene: clone,
      parts: map,
      originals: orig,
      materials: mats,
    };
  }, [gltf]);

  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const p = scrollProgressRef?.current ?? 0;

    if (mode === "hero") {
      // Gently float at 3/4 view, then center & zoom smoothly on early scroll (0% -> 15%)
      const heroScroll = clamp01(p);
      groupRef.current.position.y = Math.sin(t * 1.4) * 0.045 - heroScroll * 0.06;
      groupRef.current.position.x = THREE.MathUtils.lerp(0.18, -0.1, heroScroll);
      groupRef.current.rotation.y =
        -0.58 + Math.sin(t * 0.5) * 0.06 + heroScroll * 0.35;
      groupRef.current.rotation.x = 0.08;
      const sc = THREE.MathUtils.lerp(1.02, 1.18, heroScroll);
      groupRef.current.scale.setScalar(sc);
      return;
    }

    // Mode: "exploded" (Section 2, continuous p in 0..1 across 15%->50% scroll)
    // Phase windows inside Section 2 normalized 0..1:
    // 0.00-0.28 Reveal (glass off + explode open)
    // 0.28-0.58 Performance (orbit/zoom GPU & Motherboard, dim others)
    // 0.58-0.85 Thermals & Cables (rotate 180 deg to show RearCables & liquid routing)
    // 0.85-1.00 Reassembly (snap shut, rotate back, glide out)

    const revealIn = smooth(0.02, 0.24, p);
    const snapShut = smooth(0.84, 0.96, p);
    const explodeAmt = clamp01(revealIn * (1 - snapShut));

    const perfFocus = smooth(0.25, 0.36, p) * (1 - smooth(0.54, 0.64, p));
    const rearSpin = smooth(0.56, 0.72, p) * (1 - smooth(0.85, 0.96, p));
    const exitDrop = smooth(0.92, 1.0, p);

    // Subtle rotation choreography:
    // starts at -0.58 (3/4 glass view) -> subtly orbits to -0.35 for GPU focus -> spins 180deg (+2.58) for Rear Cables -> back cleanly
    const targetRotY =
      -0.56 + perfFocus * 0.22 + rearSpin * 3.12 + Math.sin(t * 0.4) * 0.02;
    const targetRotX = 0.08 + perfFocus * 0.09 - rearSpin * 0.05;
    const targetScale = 1.0 + perfFocus * 0.24 - exitDrop * 0.14;
    const targetPosY = -exitDrop * 0.55 + perfFocus * 0.04;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      1 - Math.exp(-delta * 7)
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      1 - Math.exp(-delta * 7)
    );
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(
        groupRef.current.scale.x,
        targetScale,
        1 - Math.exp(-delta * 7)
      )
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetPosY,
      1 - Math.exp(-delta * 7)
    );

    // Animate individual workstation components along clean CAD vectors
    const setOffset = (name: string, dx: number, dy: number, dz: number) => {
      const node = parts[name];
      const base = originals[name];
      if (!node || !base) return;
      node.position.set(base.x + dx, base.y + dy, base.z + dz);
    };

    const glassPull = smooth(0.0, 0.2, p) * (1 - smooth(0.86, 0.96, p));
    setOffset("GlassSide", glassPull * 1.45, glassPull * 0.05, glassPull * 0.45);
    setOffset("GlassFront", 0, 0, glassPull * 0.72);

    const k = explodeAmt * (1 - rearSpin * 0.45);
    setOffset("GPU", k * 0.68, -k * 0.05, k * 0.08);
    setOffset("AIOCooler", 0, k * 0.62, 0);
    setOffset("RAM", k * 0.46, 0, k * 0.14);
    setOffset("CPUBlock", k * 0.34, k * 0.04, 0);
    setOffset("FansFront", k * 0.12, 0, k * 0.68);
    setOffset("PSU", 0, -k * 0.22, -k * 0.18);
    setOffset("RearCables", -rearSpin * 0.28 - k * 0.14, 0, 0);

    // Opacity & Dimming transitions:
    // GlassSide fades when slid out; structural shell dims smoothly during Performance GPU zoom
    const glassOpacity = THREE.MathUtils.lerp(0.22, 0.0, smooth(0.04, 0.18, p) * (1 - snapShut));
    for (const m of materials["GlassSide"] || []) {
      m.transparent = true;
      m.opacity = glassOpacity;
    }
    for (const m of materials["GlassFront"] || []) {
      m.transparent = true;
      m.opacity = THREE.MathUtils.lerp(0.2, 0.03, glassPull);
    }

    const shellOpacity = THREE.MathUtils.lerp(1.0, 0.28, perfFocus) * (1 - exitDrop * 0.6);
    for (const grpName of ["Chassis", "FansFront", "PSU", "AIOCooler"]) {
      for (const m of materials[grpName] || []) {
        m.transparent = shellOpacity < 0.99;
        m.opacity = shellOpacity;
      }
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />
    </group>
  );
}
