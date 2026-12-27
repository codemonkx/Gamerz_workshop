import * as THREE from "three";
import { Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { draco } from "@gltf-transform/functions";
import draco3d from "draco3dgltf";
import fs from "node:fs";
import path from "node:path";

const doc = new Document();
const buffer = doc.createBuffer();

function makeMat(name, rgba, { metal = 0.7, rough = 0.3, emissive = [0, 0, 0], doubleSided = false } = {}) {
  const mat = doc
    .createMaterial(name)
    .setBaseColorFactor(rgba)
    .setMetallicFactor(metal)
    .setRoughnessFactor(rough)
    .setEmissiveFactor(emissive)
    .setDoubleSided(doubleSided);
  if (rgba[3] < 0.99) {
    mat.setAlphaMode("BLEND");
  }
  return mat;
}

const matChassis = makeMat("ChassisAnodized", [0.11, 0.13, 0.17, 1], { metal: 0.85, rough: 0.28 });
const matMachinedMetal = makeMat("MachinedAlum", [0.48, 0.54, 0.62, 1], { metal: 0.92, rough: 0.22 });
const matPCB = makeMat("MattePCB", [0.06, 0.08, 0.11, 1], { metal: 0.2, rough: 0.65 });
const matCopper = makeMat("CopperHeatpipe", [0.76, 0.42, 0.24, 1], { metal: 0.9, rough: 0.25 });
const matDarkSteel = makeMat("DarkSteel", [0.16, 0.19, 0.24, 1], { metal: 0.8, rough: 0.35 });
const matCyanGlow = makeMat("ElectricCyanRGB", [0.13, 0.83, 0.93, 1], {
  metal: 0.1,
  rough: 0.2,
  emissive: [0.16, 0.88, 1.0],
});
const matWhiteGlow = makeMat("CleanWhiteRGB", [0.95, 0.98, 1.0, 1], {
  metal: 0.05,
  rough: 0.2,
  emissive: [0.85, 0.94, 1.0],
});
const matGlass = makeMat("TemperedGlass", [0.55, 0.78, 0.88, 0.18], {
  metal: 0.1,
  rough: 0.06,
  doubleSided: true,
});
const matCableDark = makeMat("CableSlate", [0.09, 0.11, 0.14, 1], { metal: 0.15, rough: 0.7 });
const matCableCyan = makeMat("CableCyan", [0.1, 0.62, 0.78, 1], {
  metal: 0.2,
  rough: 0.55,
  emissive: [0.03, 0.22, 0.3],
});

function buildMeshFromGeos(name, parts) {
  const mesh = doc.createMesh(name);
  for (const { geo, mat, pos = [0, 0, 0], rot = [0, 0, 0] } of parts) {
    const g = geo.clone();
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
    m4.compose(new THREE.Vector3(...pos), q, new THREE.Vector3(1, 1, 1));
    g.applyMatrix4(m4);

    const posArr = g.attributes.position.array;
    const normArr = g.attributes.normal.array;
    const idxArr = g.index ? g.index.array : null;

    const position = doc.createAccessor().setType("VEC3").setArray(new Float32Array(posArr)).setBuffer(buffer);
    const normal = doc.createAccessor().setType("VEC3").setArray(new Float32Array(normArr)).setBuffer(buffer);
    const prim = doc.createPrimitive().setAttribute("POSITION", position).setAttribute("NORMAL", normal).setMaterial(mat);
    if (idxArr) {
      const indices = doc.createAccessor().setType("SCALAR").setArray(new Uint16Array(idxArr)).setBuffer(buffer);
      prim.setIndices(indices);
    }
    mesh.addPrimitive(prim);
  }
  return mesh;
}

const scene = doc.createScene("WorkstationScene");
const rootNode = doc.createNode("WorkstationRoot");
scene.addChild(rootNode);

function addPartNode(name, parts, nodePos = [0, 0, 0]) {
  const node = doc.createNode(name).setTranslation(nodePos).setMesh(buildMeshFromGeos(name, parts));
  rootNode.addChild(node);
  return node;
}

// Dimensions (~2.2 tall, centered cleanly around origin):
// Frame width (X left-right interior depth = 0.85), height (Y = 2.0), front-to-back depth (Z = 1.95)
// Viewing convention: Front-Right 3/4 view looks onto Tempered Glass Side at +X side (+X = Glass window side facing camera slightly right/front)
// Let's keep Z = front-to-back (+Z = Front I/O, -Z = Rear I/O), Y = up-down, X = left-right (+X = Tempered glass viewing panel!).

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (r, h, seg = 18) => new THREE.CylinderGeometry(r, r, h, seg);

// 1. ChassisFrame
addPartNode("Chassis", [
  { geo: box(0.96, 0.08, 2.04), mat: matChassis, pos: [0, 1.0, 0] }, // Top frame lid
  { geo: box(0.96, 0.08, 2.04), mat: matChassis, pos: [0, -0.96, 0] }, // Bottom floor plate
  { geo: box(0.96, 2.0, 0.08), mat: matChassis, pos: [0, 0.02, -0.98] }, // Rear I/O wall
  { geo: box(0.06, 2.0, 1.92), mat: matDarkSteel, pos: [-0.26, 0.02, 0] }, // Inner Motherboard tray (leaves -0.48..-0.29 cavity for rear cables!)
  { geo: box(0.7, 0.36, 1.96), mat: matChassis, pos: [0.1, -0.74, 0] }, // PSU shroud divider
  { geo: box(0.06, 2.0, 0.12), mat: matChassis, pos: [0.45, 0.02, 0.96] }, // Front-right structural pillar
  { geo: box(0.24, 2.0, 0.08), mat: matMachinedMetal, pos: [-0.36, 0.02, 0.98] }, // Brushed aluminum front corner bezel
  // Machined isolation feet
  { geo: box(0.18, 0.07, 0.24), mat: matMachinedMetal, pos: [0.36, -1.03, 0.78] },
  { geo: box(0.18, 0.07, 0.24), mat: matMachinedMetal, pos: [-0.36, -1.03, 0.78] },
  { geo: box(0.18, 0.07, 0.24), mat: matMachinedMetal, pos: [0.36, -1.03, -0.78] },
  { geo: box(0.18, 0.07, 0.24), mat: matMachinedMetal, pos: [-0.36, -1.03, -0.78] },
  // Left rear removable back door rim (semi-open showcase cut-frame)
  { geo: box(0.03, 1.92, 0.14), mat: matChassis, pos: [-0.47, 0.02, 0.88] },
  { geo: box(0.03, 1.92, 0.14), mat: matChassis, pos: [-0.47, 0.02, -0.88] },
  { geo: box(0.03, 0.14, 1.9), mat: matChassis, pos: [-0.47, 0.91, 0] },
  { geo: box(0.03, 0.14, 1.9), mat: matChassis, pos: [-0.47, -0.87, 0] },
]);

// 2. TemperedGlassSide (+X removable panel + Dark frame border strips)
addPartNode(
  "GlassSide",
  [
    { geo: box(0.025, 1.84, 1.86), mat: matGlass, pos: [0, 0, 0] },
    { geo: box(0.032, 0.04, 1.9), mat: matDarkSteel, pos: [0, 0.92, 0] },
    { geo: box(0.032, 0.04, 1.9), mat: matDarkSteel, pos: [0, -0.92, 0] },
    { geo: box(0.032, 1.88, 0.04), mat: matDarkSteel, pos: [0, 0, 0.93] },
    { geo: box(0.032, 1.88, 0.04), mat: matDarkSteel, pos: [0, 0, -0.93] },
  ],
  [0.47, 0.02, 0]
);

// 3. GlassFront (+Z panoramic glass)
addPartNode(
  "GlassFront",
  [{ geo: box(0.7, 1.84, 0.025), mat: matGlass, pos: [0, 0, 0] }],
  [0.1, 0.02, 0.97]
);

// 4. Motherboard (ATX inside tray at X = -0.21)
addPartNode(
  "Motherboard",
  [
    { geo: box(0.04, 1.24, 1.02), mat: matPCB, pos: [0, 0, 0] },
    { geo: box(0.09, 0.34, 0.22), mat: matMachinedMetal, pos: [0.05, 0.36, -0.34] }, // Rear I/O VRM armor
    { geo: box(0.08, 0.12, 0.56), mat: matDarkSteel, pos: [0.04, 0.54, -0.02] }, // Top VRM heatsink
    { geo: box(0.06, 0.28, 0.36), mat: matDarkSteel, pos: [0.03, -0.44, 0.26] }, // Chipset shroud
    { geo: box(0.06, 0.04, 0.42), mat: matCyanGlow, pos: [0.04, -0.34, 0.26] }, // Crisp cyan accent line
    { geo: box(0.06, 0.04, 0.36), mat: matMachinedMetal, pos: [0.04, -0.05, -0.08] }, // Steel PCIe x16
  ],
  [-0.21, 0.14, -0.22]
);

// 5. CPUBlock + Pump & Hoses
addPartNode(
  "CPUBlock",
  [
    { geo: box(0.11, 0.24, 0.24), mat: matMachinedMetal, pos: [0, 0, 0] },
    { geo: box(0.12, 0.18, 0.18), mat: matDarkSteel, pos: [0.01, 0, 0] },
    { geo: box(0.125, 0.13, 0.13), mat: matCyanGlow, pos: [0.015, 0, 0] },
  ],
  [-0.12, 0.36, -0.24]
);

// 6. RAMSticks (4x DDR5 modules)
addPartNode(
  "RAM",
  [0, 1, 2, 3].flatMap((i) => {
    const zOff = i * 0.052;
    return [
      { geo: box(0.11, 0.34, 0.026), mat: matDarkSteel, pos: [0, 0, zOff] },
      { geo: box(0.116, 0.032, 0.028), mat: matCyanGlow, pos: [0.004, 0.17, zOff] },
    ];
  }),
  [-0.11, 0.36, 0.04]
);

// 7. GPU (Flagship 3-fan RTX 5090 Obsidian + copper fins + cyan edge lightbar)
addPartNode(
  "GPU",
  [
    { geo: box(0.42, 0.16, 1.18), mat: matDarkSteel, pos: [0, 0, 0] }, // Shroud
    { geo: box(0.43, 0.04, 1.16), mat: matMachinedMetal, pos: [0, 0.065, 0] }, // Top brushed backplate
    { geo: box(0.44, 0.024, 0.96), mat: matCyanGlow, pos: [0.01, 0.04, 0.04] }, // Crisp electric cyan side bar
    { geo: box(0.36, 0.09, 1.12), mat: matCopper, pos: [0.01, -0.02, 0] }, // Exposed copper vapor-chamber fins
    // Bottom axial turbine fan rings (-Y face)
    ...[-0.36, 0, 0.36].map((zOff) => ({
      geo: cyl(0.14, 0.03, 18),
      mat: matChassis,
      pos: [0.02, -0.075, zOff],
    })),
  ],
  [-0.01, -0.04, -0.06]
);

// 8. AIORadiator + 3 Top Fans
addPartNode(
  "AIOCooler",
  [
    { geo: box(0.38, 0.1, 1.48), mat: matMachinedMetal, pos: [0, 0.08, 0] },
    ...[-0.46, 0, 0.46].flatMap((zOff) => [
      { geo: box(0.36, 0.08, 0.42), mat: matDarkSteel, pos: [0, -0.01, zOff] },
      { geo: cyl(0.16, 0.086, 18), mat: matCyanGlow, pos: [0, -0.012, zOff] },
      { geo: cyl(0.06, 0.092, 14), mat: matChassis, pos: [0, -0.012, zOff] },
    ]),
  ],
  [0.06, 0.85, -0.04]
);

// 9. Side / Front Intake Fans
addPartNode(
  "FansFront",
  [-0.48, 0, 0.48].flatMap((yOff) => [
    { geo: box(0.09, 0.42, 0.42), mat: matDarkSteel, pos: [0, yOff, 0] },
    { geo: cyl(0.16, 0.095, 18), mat: matWhiteGlow, pos: [0, yOff, 0], rot: [0, 0, Math.PI / 2] },
    { geo: cyl(0.06, 0.1, 14), mat: matChassis, pos: [0, yOff, 0], rot: [0, 0, Math.PI / 2] },
  ]),
  [0.12, 0.12, 0.72]
);

// 10. PSU (1000W Titanium lower bay)
addPartNode(
  "PSU",
  [
    { geo: box(0.42, 0.28, 0.66), mat: matChassis, pos: [0, 0, 0] },
    { geo: box(0.43, 0.12, 0.44), mat: matMachinedMetal, pos: [0.005, 0, 0] },
  ],
  [-0.02, -0.76, -0.52]
);

// 11. RearBraidedCables (Hidden cleanly behind tray at -X; unveiled on 180° spin!)
addPartNode(
  "RearCables",
  [
    // 24-pin main vertical braided spine
    { geo: box(0.05, 1.15, 0.12), mat: matCableDark, pos: [0, -0.1, 0.24] },
    { geo: box(0.056, 1.15, 0.03), mat: matCableCyan, pos: [-0.004, -0.1, 0.24] },
    // Aluminum cable combs
    { geo: box(0.07, 0.04, 0.16), mat: matMachinedMetal, pos: [-0.01, 0.25, 0.24] },
    { geo: box(0.07, 0.04, 0.16), mat: matMachinedMetal, pos: [-0.01, -0.15, 0.24] },
    { geo: box(0.07, 0.04, 0.16), mat: matMachinedMetal, pos: [-0.01, -0.5, 0.24] },
    // CPU EPS upper harness
    { geo: box(0.045, 0.08, 0.66), mat: matCableDark, pos: [0, 0.68, -0.05] },
    { geo: box(0.05, 0.025, 0.66), mat: matCableCyan, pos: [-0.004, 0.68, -0.05] },
    // GPU 12V-2x6 combed bridge running to lower PSU basement
    { geo: box(0.05, 0.85, 0.09), mat: matCableDark, pos: [0, -0.35, -0.25] },
    { geo: box(0.056, 0.85, 0.026), mat: matCableCyan, pos: [-0.004, -0.35, -0.25] },
    { geo: box(0.07, 0.04, 0.13), mat: matMachinedMetal, pos: [-0.01, -0.22, -0.25] },
  ],
  [-0.36, 0.04, -0.06]
);

await doc.transform(
  draco({
    method: "edgebreaker",
    encodeSpeed: 5,
    decodeSpeed: 5,
  })
);

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  "draco3d.decoder": await draco3d.createDecoderModule(),
  "draco3d.encoder": await draco3d.createEncoderModule(),
});

const outPath = path.resolve("public/models/custom-pc-draco.glb");
await io.write(outPath, doc);
const stat = fs.statSync(outPath);
console.log(`Generated Draco .glb at ${outPath} (${stat.size} bytes)`);
