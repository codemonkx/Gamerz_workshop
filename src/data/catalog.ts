export type SocketType = "AM5" | "LGA1851";

export interface ComponentItem {
  id: string;
  category:
    | "cpu"
    | "motherboard"
    | "gpu"
    | "ram"
    | "storage"
    | "cooling"
    | "psu"
    | "case";
  name: string;
  brand: string;
  price: number;
  wattage: number;
  scoreGaming: number;
  scoreCreator: number;
  scoreAI: number;
  specs: string;
  socket?: SocketType;
  memoryType?: "DDR5";
  maxGpuLengthMm?: number;
  gpuLengthMm?: number;
  radiatorMm?: number;
  maxRadiatorMm?: number;
  psuWattage?: number;
  vramGb?: number;
  noiseDba?: number;
}

export const COMPONENTS: ComponentItem[] = [
  // CPUs
  {
    id: "cpu-9800x3d",
    category: "cpu",
    name: "AMD Ryzen 7 9800X3D",
    brand: "AMD",
    price: 479,
    wattage: 120,
    scoreGaming: 99,
    scoreCreator: 82,
    scoreAI: 74,
    socket: "AM5",
    specs: "8 Cores / 16 Threads · 5.2 GHz Boost · 96MB 3D V-Cache",
  },
  {
    id: "cpu-9950x3d",
    category: "cpu",
    name: "AMD Ryzen 9 9950X3D",
    brand: "AMD",
    price: 699,
    wattage: 170,
    scoreGaming: 100,
    scoreCreator: 98,
    scoreAI: 94,
    socket: "AM5",
    specs: "16 Cores / 32 Threads · 5.7 GHz Boost · 144MB Cache",
  },
  {
    id: "cpu-285k",
    category: "cpu",
    name: "Intel Core Ultra 9 285K",
    brand: "Intel",
    price: 589,
    wattage: 195,
    scoreGaming: 92,
    scoreCreator: 97,
    scoreAI: 90,
    socket: "LGA1851",
    specs: "24 Cores (8P+16E) · 5.7 GHz Turbo · PCIe 5.0 Lanes",
  },
  {
    id: "cpu-9700x",
    category: "cpu",
    name: "AMD Ryzen 7 9700X Low-TDP",
    brand: "AMD",
    price: 349,
    wattage: 65,
    scoreGaming: 88,
    scoreCreator: 78,
    scoreAI: 70,
    socket: "AM5",
    specs: "8 Cores / 16 Threads · 65W Eco Thermal Profile",
  },

  // Motherboards
  {
    id: "mobo-x870e-hero",
    category: "motherboard",
    name: "ASUS ROG Crosshair X870E Hero",
    brand: "ASUS",
    price: 649,
    wattage: 45,
    scoreGaming: 96,
    scoreCreator: 98,
    scoreAI: 98,
    socket: "AM5",
    memoryType: "DDR5",
    specs: "AM5 ATX · Dual PCIe 5.0 x16 · WiFi 7 · 5× M.2",
  },
  {
    id: "mobo-b650e-creator",
    category: "motherboard",
    name: "MSI MPG B650 Carbon WiFi",
    brand: "MSI",
    price: 319,
    wattage: 35,
    scoreGaming: 92,
    scoreCreator: 90,
    scoreAI: 86,
    socket: "AM5",
    memoryType: "DDR5",
    specs: "AM5 ATX · 18-Phase VRM · 4× M.2 Thermal Shields",
  },
  {
    id: "mobo-z890-proart",
    category: "motherboard",
    name: "ASUS ProArt Z890-Creator WiFi",
    brand: "ASUS",
    price: 499,
    wattage: 45,
    scoreGaming: 90,
    scoreCreator: 99,
    scoreAI: 97,
    socket: "LGA1851",
    memoryType: "DDR5",
    specs: "LGA1851 · Dual Thunderbolt 5 · 10Gb Ethernet",
  },

  // GPUs
  {
    id: "gpu-5090",
    category: "gpu",
    name: "NVIDIA GeForce RTX 5090 FE",
    brand: "NVIDIA",
    price: 1999,
    wattage: 575,
    scoreGaming: 100,
    scoreCreator: 100,
    scoreAI: 100,
    gpuLengthMm: 304,
    vramGb: 32,
    specs: "32GB GDDR7 · 512-Bit · DLSS 4 Multi Frame Gen",
  },
  {
    id: "gpu-5080",
    category: "gpu",
    name: "RTX 5080 Obsidian Titanium OC",
    brand: "NVIDIA",
    price: 1149,
    wattage: 360,
    scoreGaming: 93,
    scoreCreator: 91,
    scoreAI: 88,
    gpuLengthMm: 336,
    vramGb: 16,
    specs: "16GB GDDR7 · Vapor Chamber Tri-Fan · 4K Ultra Ready",
  },
  {
    id: "gpu-5070ti",
    category: "gpu",
    name: "RTX 5070 Ti Ventus Studio",
    brand: "MSI",
    price: 799,
    wattage: 300,
    scoreGaming: 85,
    scoreCreator: 84,
    scoreAI: 78,
    gpuLengthMm: 308,
    vramGb: 16,
    specs: "16GB GDDR7 · Dual-Slot Pro Airflow · 1440p 240Hz",
  },
  {
    id: "gpu-dual-5090",
    category: "gpu",
    name: "2× RTX 5090 NV-Tensor Workstation Pair",
    brand: "NVIDIA",
    price: 3998,
    wattage: 920,
    scoreGaming: 99,
    scoreCreator: 100,
    scoreAI: 100,
    gpuLengthMm: 336,
    vramGb: 64,
    specs: "64GB Combined GDDR7 · Local LLM & Multi-Node Octane",
  },

  // RAM
  {
    id: "ram-64-6400",
    category: "ram",
    name: "64GB (2×32GB) G.Skill Trident Z5 Neo DDR5-6400",
    brand: "G.Skill",
    price: 249,
    wattage: 14,
    scoreGaming: 96,
    scoreCreator: 95,
    scoreAI: 90,
    memoryType: "DDR5",
    specs: "CL30 Low-Latency · AMD EXPO & XMP 3.0 Certified",
  },
  {
    id: "ram-128-5600",
    category: "ram",
    name: "128GB (4×32GB) Corsair Dominator Titanium DDR5",
    brand: "Corsair",
    price: 499,
    wattage: 24,
    scoreGaming: 94,
    scoreCreator: 100,
    scoreAI: 100,
    memoryType: "DDR5",
    specs: "DHX Fin Cooling · Heavy 3D & Dataset Buffer",
  },
  {
    id: "ram-32-6000",
    category: "ram",
    name: "32GB (2×16GB) Kingston Fury Beast DDR5-6000",
    brand: "Kingston",
    price: 129,
    wattage: 10,
    scoreGaming: 92,
    scoreCreator: 82,
    scoreAI: 72,
    memoryType: "DDR5",
    specs: "CL30 Tight Timings · Matte Black Low-Profile",
  },

  // Storage
  {
    id: "ssd-4tb-gen5",
    category: "storage",
    name: "4TB Crucial T705 PCIe Gen5 NVMe",
    brand: "Crucial",
    price: 429,
    wattage: 10,
    scoreGaming: 98,
    scoreCreator: 100,
    scoreAI: 98,
    specs: "14,500 MB/s Sequential Read · DirectHeatsink",
  },
  {
    id: "ssd-2tb-gen4",
    category: "storage",
    name: "2TB Samsung 990 Pro Gen4 NVMe",
    brand: "Samsung",
    price: 179,
    wattage: 8,
    scoreGaming: 95,
    scoreCreator: 92,
    scoreAI: 88,
    specs: "7,450 MB/s Read · Dedicated OS & Project Cache",
  },

  // Cooling
  {
    id: "cool-360-loop",
    category: "cooling",
    name: "Aether 360mm CNC Copper Custom AIO",
    brand: "Atelier Lab",
    price: 249,
    wattage: 22,
    scoreGaming: 98,
    scoreCreator: 99,
    scoreAI: 98,
    radiatorMm: 360,
    noiseDba: 24,
    specs: "360mm Push-Pull · CNC Coldplate · 24 dBA Floor",
  },
  {
    id: "cool-240-silent",
    category: "cooling",
    name: "Noctua NH-D15 Chromax Dual-Tower",
    brand: "Noctua",
    price: 129,
    wattage: 6,
    scoreGaming: 90,
    scoreCreator: 91,
    scoreAI: 90,
    radiatorMm: 240,
    noiseDba: 19,
    specs: "Near-Silent 19 dBA Acoustics · Zero Pump Hum",
  },

  // PSU
  {
    id: "psu-1000",
    category: "psu",
    name: "1000W Seasonic Vertex ATX 3.1 Titanium",
    brand: "Seasonic",
    price: 239,
    wattage: 0,
    psuWattage: 1000,
    scoreGaming: 95,
    scoreCreator: 95,
    scoreAI: 90,
    specs: "Native 12V-2x6 · Hand-Combed Parachute Braided Cables",
  },
  {
    id: "psu-1600",
    category: "psu",
    name: "1600W Corsair AX1600i Digital ATX 3.1",
    brand: "Corsair",
    price: 499,
    wattage: 0,
    psuWattage: 1600,
    scoreGaming: 100,
    scoreCreator: 100,
    scoreAI: 100,
    specs: "GaN FET 94% Efficiency · Multi-GPU Ready · Dual 12VHPWR",
  },
  {
    id: "psu-750",
    category: "psu",
    name: "750W be quiet! Dark Power 13 Gold",
    brand: "be quiet!",
    price: 149,
    wattage: 0,
    psuWattage: 750,
    scoreGaming: 88,
    scoreCreator: 85,
    scoreAI: 70,
    specs: "Zero-RPM Mode Under 50% Load · Ultra Quiet",
  },

  // Cases
  {
    id: "case-monolith-xl",
    category: "case",
    name: "Atelier Monolith-X Dual-Chamber Panoramic",
    brand: "Atelier",
    price: 229,
    wattage: 15,
    scoreGaming: 99,
    scoreCreator: 99,
    scoreAI: 99,
    maxGpuLengthMm: 420,
    maxRadiatorMm: 420,
    specs: "4mm Tempered Glass · 420mm GPU Fit · Rear Cable Channels",
  },
  {
    id: "case-compact-air",
    category: "case",
    name: "Atelier Nano-Mesh Silent Acoustic Chamber",
    brand: "Atelier",
    price: 169,
    wattage: 10,
    scoreGaming: 90,
    scoreCreator: 88,
    scoreAI: 80,
    maxGpuLengthMm: 325,
    maxRadiatorMm: 280,
    specs: "22L Clean Footprint · Noise-Damped Side Baffles",
  },
];

export interface UseCasePreset {
  id: string;
  mission: string;
  tagline: string;
  description: string;
  ctaLabel: string;
  startingPrice: number;
  image: string;
  tag: string;
  fpsEstimate: string;
  thermals: string;
  noiseFloor: string;
  partIds: {
    cpu: string;
    motherboard: string;
    gpu: string;
    ram: string;
    storage: string;
    cooling: string;
    psu: string;
    case: string;
  };
}

export const USE_CASE_PRESETS: UseCasePreset[] = [
  {
    id: "preset-gaming-4k",
    mission: "Competitive & 4K Gaming",
    tagline: "Max settings, high refresh rates, zero stutter.",
    description:
      "Built around low-latency 3D V-Cache silicon and unthrottled Blackwell frame generation under 58°C peak load.",
    ctaLabel: "Customize Gaming Rig",
    startingPrice: 2499,
    image: "/images/build-gaming.webp",
    tag: "360 FPS · 1440P",
    fpsEstimate: "242 FPS Cyberpunk PT",
    thermals: "56°C Load",
    noiseFloor: "26 dBA",
    partIds: {
      cpu: "cpu-9800x3d",
      motherboard: "mobo-b650e-creator",
      gpu: "gpu-5080",
      ram: "ram-32-6000",
      storage: "ssd-2tb-gen4",
      cooling: "cool-360-loop",
      psu: "psu-1000",
      case: "case-monolith-xl",
    },
  },
  {
    id: "preset-creator",
    mission: "Video Editing & 3D Rendering",
    tagline: "Built for Premiere, Blender, and heavy timelines.",
    description:
      "Dual Thunderbolt / Gen5 scratch disks and 64GB high-bandwidth DDR5 eliminate timeline scrubbing drops and OptiX stalls.",
    ctaLabel: "Customize Creator Rig",
    startingPrice: 3299,
    image: "/images/build-creator.webp",
    tag: "GEN5 · 42s BLENDER",
    fpsEstimate: "14,500 MB/s Scratch",
    thermals: "58°C Sustained",
    noiseFloor: "24 dBA",
    partIds: {
      cpu: "cpu-285k",
      motherboard: "mobo-z890-proart",
      gpu: "gpu-5080",
      ram: "ram-64-6400",
      storage: "ssd-4tb-gen5",
      cooling: "cool-360-loop",
      psu: "psu-1000",
      case: "case-monolith-xl",
    },
  },
  {
    id: "preset-aiml",
    mission: "AI, ML & Data Workstations",
    tagline: "Multi-GPU support, high VRAM, sustained compute.",
    description:
      "Engineered for 70B local quantization, ComfyUI batches, and PyTorch runs on 1600W Titanium GaN power rails.",
    ctaLabel: "Customize Workstation",
    startingPrice: 6199,
    image: "/images/build-aiml.webp",
    tag: "64GB VRAM · ATX 3.1",
    fpsEstimate: "162 tok/s Llama-3",
    thermals: "62°C Dual-Load",
    noiseFloor: "31 dBA",
    partIds: {
      cpu: "cpu-9950x3d",
      motherboard: "mobo-x870e-hero",
      gpu: "gpu-dual-5090",
      ram: "ram-128-5600",
      storage: "ssd-4tb-gen5",
      cooling: "cool-360-loop",
      psu: "psu-1600",
      case: "case-monolith-xl",
    },
  },
  {
    id: "preset-silent",
    mission: "Compact & Silent Office",
    tagline: "Small footprint, whisper-quiet acoustics.",
    description:
      "Sub-20 dBA acoustic tuning with damped dual chambers and zero-RPM PSU curves for audio mastering and executive desks.",
    ctaLabel: "Customize Compact Rig",
    startingPrice: 1799,
    image: "/images/build-silent.webp",
    tag: "19 dBA SILENT",
    fpsEstimate: "19 dBA Whisper",
    thermals: "52°C Idle/Mix",
    noiseFloor: "19 dBA",
    partIds: {
      cpu: "cpu-9700x",
      motherboard: "mobo-b650e-creator",
      gpu: "gpu-5070ti",
      ram: "ram-32-6000",
      storage: "ssd-2tb-gen4",
      cooling: "cool-240-silent",
      psu: "psu-750",
      case: "case-compact-air",
    },
  },
];

export interface CustomerShowcaseBuild {
  id: string;
  owner: string;
  role: string;
  title: string;
  specs: string;
  quote: string;
  rating: number;
  image: string;
  presetId: string;
  partIds: UseCasePreset["partIds"];
}

export const CUSTOMER_BUILDS: CustomerShowcaseBuild[] = [
  {
    id: "cb-1",
    owner: "Marcus Vance",
    role: "Senior VFX Lead · Los Angeles",
    title: "Monolith 5090 Houdini Node",
    specs: "RTX 5090 · Ryzen 9 9950X3D · 128GB DDR5 · Gen5 NVMe",
    quote:
      "The rear braided cable harnesses look like watchmaking. Instapak expanding foam locked the 5090 dead tight across coast-to-coast freight.",
    rating: 5,
    image: "/images/hero-rig.webp",
    presetId: "preset-aiml",
    partIds: USE_CASE_PRESETS[2].partIds,
  },
  {
    id: "cb-2",
    owner: "Sora Takahashi",
    role: "Competitive Valorant & Streamer",
    title: "Apex Zero-Stutter 360Hz Rig",
    specs: "RTX 5080 OC · Ryzen 7 9800X3D · 64GB DDR5-6400 · 360mm Loop",
    quote:
      "Zero bloatware, XMP + PBO already dialled in, and direct Discord/phone access to the technician who stress-tested my loop for 24 hours.",
    rating: 5,
    image: "/images/build-creator.webp",
    presetId: "preset-gaming-4k",
    partIds: USE_CASE_PRESETS[0].partIds,
  },
  {
    id: "cb-3",
    owner: "Dr. Elena Rostova",
    role: "Quant & ML Architect",
    title: "Obsidian Silence Tensor Lab",
    specs: "2× RTX 5090 · X870E Hero · 1600W Titanium · Custom Curves",
    quote:
      "Stays whisper-quiet under 12-hour LoRA fine-tuning runs. Packaging was bulletproof and build tracking updated at every QA stage.",
    rating: 5,
    image: "/images/build-aiml.webp",
    presetId: "preset-creator",
    partIds: USE_CASE_PRESETS[1].partIds,
  },
];

export interface BuildOrderRecord {
  orderId: string;
  customer: string;
  buildName: string;
  stageIndex: number; // 0..3
  stages: {
    title: string;
    timestamp: string;
    detail: string;
    done: boolean;
  }[];
  telemetry: {
    cpuTemp: string;
    gpuTemp: string;
    burnHours: string;
    noiseDba: string;
  };
}

export const SAMPLE_ORDERS: Record<string, BuildOrderRecord> = {
  "GW-2026-8841": {
    orderId: "GW-2026-8841",
    customer: "Aarav Verma",
    buildName: "RTX 5090 · Ryzen 9 9950X3D Custom Loop",
    stageIndex: 2,
    stages: [
      {
        title: "Parts Ordered & Verified",
        timestamp: "Dec 12 · 09:40 UTC",
        detail: "All serials binned & XMP kits cleared Bench Inventory QA.",
        done: true,
      },
      {
        title: "Precision Assembly & Cabling",
        timestamp: "Dec 13 · 14:20 UTC",
        detail: "14mm frosted tubes pressure-tested; rear combed 12V-2x6 harnessed.",
        done: true,
      },
      {
        title: "24h Thermal Stress Testing",
        timestamp: "Active · Hour 19 / 24",
        detail: "Running sustained Prime95 Small FFT + FurMark 4K loop.",
        done: false,
      },
      {
        title: "Instapak Sealed & Shipped",
        timestamp: "Pending QA Sign-off",
        detail: "Insured signature foam transit + BIOS/drivers sign-off sheet.",
        done: false,
      },
    ],
    telemetry: {
      cpuTemp: "57.4°C",
      gpuTemp: "54.8°C",
      burnHours: "19.2 / 24 hrs",
      noiseDba: "25.4 dBA",
    },
  },
  "GW-2026-7390": {
    orderId: "GW-2026-7390",
    customer: "Claire Bennett",
    buildName: "ProArt Creator Z890 · RTX 5080 Titanium",
    stageIndex: 3,
    stages: [
      {
        title: "Parts Ordered & Verified",
        timestamp: "Dec 09 · 11:15 UTC",
        detail: "Gen5 NVMe & ProArt board inspected.",
        done: true,
      },
      {
        title: "Precision Assembly & Cabling",
        timestamp: "Dec 10 · 16:45 UTC",
        detail: "Zero cable crossover behind motherboard backplate.",
        done: true,
      },
      {
        title: "24h Thermal Stress Testing",
        timestamp: "Dec 11 · 18:00 UTC",
        detail: "Passed 24h continuous thermal soak with 0 WHEA errors.",
        done: true,
      },
      {
        title: "Instapak Sealed & Shipped",
        timestamp: "Dec 12 · 08:30 UTC",
        detail: "FedEx Priority Overnight · Tracking #FX-9940218-US.",
        done: true,
      },
    ],
    telemetry: {
      cpuTemp: "55.1°C",
      gpuTemp: "53.9°C",
      burnHours: "24.0 / 24 hrs",
      noiseDba: "23.8 dBA",
    },
  },
};

export interface CompatibilityReport {
  ok: boolean;
  warnings: string[];
  errors: string[];
  estimatedWattage: number;
  recommendedPsu: number;
  psuHeadroomPct: number;
  fps1080p: number;
  fps1440p: number;
  fps4k: number;
  blenderSeconds: number;
}

export function evaluateCompatibility(
  selected: Record<ComponentItem["category"], ComponentItem>
): CompatibilityReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (selected.cpu.socket !== selected.motherboard.socket) {
    errors.push(
      `Socket mismatch: ${selected.cpu.name} (${selected.cpu.socket}) requires a ${selected.cpu.socket} motherboard (selected ${selected.motherboard.socket}).`
    );
  }

  const gpuLen = selected.gpu.gpuLengthMm ?? 300;
  const maxGpu = selected.case.maxGpuLengthMm ?? 380;
  if (gpuLen > maxGpu) {
    errors.push(
      `Clearance conflict: ${selected.gpu.name} (${gpuLen}mm) exceeds ${selected.case.name} max clearance (${maxGpu}mm).`
    );
  }

  const rad = selected.cooling.radiatorMm ?? 240;
  const maxRad = selected.case.maxRadiatorMm ?? 280;
  if (rad > maxRad) {
    errors.push(
      `Radiator fit conflict: ${rad}mm cooler does not fit ${selected.case.name} (max ${maxRad}mm).`
    );
  }

  const estimatedWattage = Math.round(
    selected.cpu.wattage +
      selected.gpu.wattage +
      selected.motherboard.wattage +
      selected.ram.wattage +
      selected.storage.wattage +
      selected.cooling.wattage +
      selected.case.wattage +
      45
  );
  const psuCapacity = selected.psu.psuWattage ?? 850;
  const recommendedPsu = Math.ceil((estimatedWattage * 1.35) / 50) * 50;
  const psuHeadroomPct = Math.round(((psuCapacity - estimatedWattage) / psuCapacity) * 100);

  if (psuCapacity < estimatedWattage) {
    errors.push(
      `Insufficient power: estimated draw ${estimatedWattage}W exceeds ${selected.psu.name} (${psuCapacity}W).`
    );
  } else if (psuCapacity < recommendedPsu) {
    warnings.push(
      `Tight power margin (${psuHeadroomPct}% headroom). We recommend >= ${recommendedPsu}W for silent sustained boost clocks.`
    );
  }

  const gScore = selected.gpu.scoreGaming * 0.68 + selected.cpu.scoreGaming * 0.32;
  const cScore = selected.gpu.scoreCreator * 0.58 + selected.cpu.scoreCreator * 0.32 + selected.ram.scoreCreator * 0.1;

  const fps1080p = Math.round(gScore * 3.18);
  const fps1440p = Math.round(gScore * 2.46);
  const fps4k = Math.round(gScore * 1.48);
  const blenderSeconds = Math.max(18, Math.round(142 - cScore * 1.15));

  return {
    ok: errors.length === 0,
    warnings,
    errors,
    estimatedWattage,
    recommendedPsu,
    psuHeadroomPct,
    fps1080p,
    fps1440p,
    fps4k,
    blenderSeconds,
  };
}
