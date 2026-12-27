export type PrebuildSlug =
  | "gw-01-studio"
  | "gw-02-apex"
  | "gw-03-monolith"
  | "gw-04-compact";

export type PrebuildFilter =
  | "All"
  | "4K Gaming"
  | "Creator"
  | "AI / Render"
  | "Compact SFF";

export interface PrebuildSpecItem {
  slot: string;
  label: string;
  part: string;
  detail: string;
}

export interface UpgradeOption {
  id: string;
  name: string;
  detail: string;
  delta: number;
  wattDelta?: number;
}

export interface UpgradeGroup {
  key: "gpu" | "cpu" | "ram" | "storage" | "cooling";
  label: string;
  slotIndex: number; // maps into specs8 array
  options: UpgradeOption[];
}

export interface PrebuildBenchmark {
  label: string;
  value: string;
  sublabel: string;
  barPct: number;
}

export interface PrebuildModel {
  slug: PrebuildSlug;
  id: string;
  name: string;
  tagline: string;
  basePrice: number;
  badge: string;
  flagship?: boolean;
  acousticDba: number;
  peakTempC: number;
  powerDrawW: number;
  image: string;
  cardSpecs: string[];
  homeCategories: Array<"All Builds" | "4K Gaming" | "Creator" | "AI / Render">;
  prebuildCategories: PrebuildFilter[];
  specs8: PrebuildSpecItem[];
  benchmarks: PrebuildBenchmark[];
  upgrades: UpgradeGroup[];
}

export const PREBUILDS_DATA: PrebuildModel[] = [
  {
    slug: "gw-01-studio",
    id: "GW-01 // STUDIO",
    name: "STUDIO SILENCE",
    tagline:
      "Whisper-quiet creator workstation engineered for Premiere, DaVinci Resolve, and zero-distraction studio acoustics.",
    basePrice: 3490,
    badge: "22 dBA",
    acousticDba: 22,
    peakTempC: 58,
    powerDrawW: 590,
    image: "/images/pc-studio.png",
    cardSpecs: [
      "RTX 5080 16GB · Ryzen 9 9950X",
      "64GB DDR5-6000 · 4TB Gen5 NVMe",
    ],
    homeCategories: ["All Builds", "Creator"],
    prebuildCategories: ["All", "Creator"],
    specs8: [
      {
        slot: "01 CHASSIS",
        label: "Chassis",
        part: "GAMERZWORKSHOP GW-01 Studio Compact",
        detail: "Brushed Anodized Aluminum · Acoustic Dampened",
      },
      {
        slot: "02 GRAPHICS",
        label: "GPU",
        part: "NVIDIA GeForce RTX 5080 16GB",
        detail: "16GB GDDR7 · Dual-Encoder NVENC",
      },
      {
        slot: "03 PROCESSOR",
        label: "CPU",
        part: "AMD Ryzen 9 9950X",
        detail: "16 Cores / 32 Threads · 5.7 GHz Boost",
      },
      {
        slot: "04 MOTHERBOARD",
        label: "Motherboard",
        part: "ASUS ProArt X870E-Creator WiFi",
        detail: "AM5 · Dual USB4 · 10GbE LAN",
      },
      {
        slot: "05 COOLING",
        label: "Cooling",
        part: "Noctua NH-D15 G2 Chromax.Black",
        detail: "Zero-Pump-Noise Dual-Tower Air",
      },
      {
        slot: "06 MEMORY",
        label: "RAM",
        part: "64GB (2x32GB) DDR5-6000 CL30",
        detail: "Low-Profile Matte Black · EXPO Tuned",
      },
      {
        slot: "07 STORAGE",
        label: "Storage",
        part: "4TB Crucial T705 PCIe Gen5 NVMe",
        detail: "14,100 MB/s Sequential Read",
      },
      {
        slot: "08 POWER SUPPLY",
        label: "PSU",
        part: "Seasonic VERTEX PX-1000 1000W",
        detail: "80+ Platinum · Zero-RPM Fan Mode",
      },
    ],
    benchmarks: [
      {
        label: "4K ULTRA GAMING",
        value: "148 FPS",
        sublabel: "Cyberpunk 2077 · DLSS 4 Quality",
        barPct: 82,
      },
      {
        label: "BLENDER / AI RENDER",
        value: "6,840",
        sublabel: "Blender OpenData GPU Score",
        barPct: 79,
      },
      {
        label: "ACOUSTIC LOAD",
        value: "22 dBA",
        sublabel: "Whisper-Quiet Studio Chamber (1m)",
        barPct: 30,
      },
    ],
    upgrades: [
      {
        key: "gpu",
        label: "GRAPHICS (GPU)",
        slotIndex: 1,
        options: [
          {
            id: "5080",
            name: "NVIDIA GeForce RTX 5080 16GB",
            detail: "Included · 16GB GDDR7 · 58°C Load",
            delta: 0,
          },
          {
            id: "5090",
            name: "NVIDIA GeForce RTX 5090 32GB",
            detail: "32GB GDDR7 · 4K 240Hz / Heavy 3D",
            delta: 950,
            wattDelta: 90,
          },
        ],
      },
      {
        key: "cpu",
        label: "PROCESSOR (CPU)",
        slotIndex: 2,
        options: [
          {
            id: "9950x",
            name: "AMD Ryzen 9 9950X",
            detail: "Included · 16C / 32T Creator Flagship",
            delta: 0,
          },
          {
            id: "9950x3d",
            name: "AMD Ryzen 9 9950X3D",
            detail: "16C / 32T · 3D V-Cache Hybrid",
            delta: 140,
          },
        ],
      },
      {
        key: "ram",
        label: "MEMORY (RAM)",
        slotIndex: 5,
        options: [
          {
            id: "64gb",
            name: "64GB (2x32GB) DDR5-6000 CL30",
            detail: "Included · EXPO Validated",
            delta: 0,
          },
          {
            id: "128gb",
            name: "128GB (4x32GB) DDR5-6000",
            detail: "Workstation Timeline Capacity",
            delta: 290,
          },
        ],
      },
      {
        key: "storage",
        label: "STORAGE (NVME)",
        slotIndex: 6,
        options: [
          {
            id: "4tb",
            name: "4TB Crucial T705 Gen5 NVMe",
            detail: "Included · 14,100 MB/s Read",
            delta: 0,
          },
          {
            id: "8tb",
            name: "8TB Dual 4TB Gen5 RAID-0",
            detail: "High-Speed RAW Scratch Array",
            delta: 480,
          },
        ],
      },
    ],
  },
  {
    slug: "gw-02-apex",
    id: "GW-02 // APEX",
    name: "APEX 4K ULTRA",
    tagline:
      "Our flagship matte-black & brushed-aluminum gaming and creator rig—zero thermal throttling at 240Hz.",
    basePrice: 4890,
    badge: "FLAGSHIP",
    flagship: true,
    acousticDba: 24,
    peakTempC: 61,
    powerDrawW: 740,
    image: "/images/pc-apex.png",
    cardSpecs: [
      "RTX 5090 32GB · Ryzen 9 9950X3D",
      "64GB DDR5-6400 · 360mm AIO Loop",
    ],
    homeCategories: ["All Builds", "4K Gaming", "Creator"],
    prebuildCategories: ["All", "4K Gaming", "Creator"],
    specs8: [
      {
        slot: "01 CHASSIS",
        label: "Chassis",
        part: "GAMERZWORKSHOP GW-02 Apex Mid-Tower",
        detail: "CNC Brushed Aluminum · 4mm Tempered Glass",
      },
      {
        slot: "02 GRAPHICS",
        label: "GPU",
        part: "NVIDIA GeForce RTX 5090 32GB",
        detail: "32GB GDDR7 · Custom Vertical Mount",
      },
      {
        slot: "03 PROCESSOR",
        label: "CPU",
        part: "AMD Ryzen 9 9950X3D",
        detail: "16 Cores / 32 Threads · 5.7 GHz Boost · 3D V-Cache",
      },
      {
        slot: "04 MOTHERBOARD",
        label: "Motherboard",
        part: "ASUS ROG Crosshair X870E Hero",
        detail: "AM5 · Dual PCIe 5.0 · Wi-Fi 7",
      },
      {
        slot: "05 COOLING",
        label: "Cooling",
        part: "GW Custom 360mm Silent AIO",
        detail: "Matte Black Pump · 3x Static-Pressure Fans",
      },
      {
        slot: "06 MEMORY",
        label: "RAM",
        part: "64GB (2x32GB) DDR5-6400 CL30",
        detail: "Low-Latency EXPO Kit · Matte Black",
      },
      {
        slot: "07 STORAGE",
        label: "Storage",
        part: "4TB Crucial T705 PCIe Gen5 NVMe",
        detail: "14,100 MB/s Sequential Read",
      },
      {
        slot: "08 POWER SUPPLY",
        label: "PSU",
        part: "Corsair HX1200i 1200W 80+ Platinum",
        detail: "ATX 3.1 · Custom Braided 12V-2x6",
      },
    ],
    benchmarks: [
      {
        label: "4K ULTRA GAMING",
        value: "214 FPS",
        sublabel: "4K Max Ray Tracing · Zero Frame Drops",
        barPct: 96,
      },
      {
        label: "BLENDER / AI RENDER",
        value: "11,420",
        sublabel: "Blender OpenData GPU Score",
        barPct: 94,
      },
      {
        label: "ACOUSTIC LOAD",
        value: "24 dBA",
        sublabel: "24h Burn-In Acoustic Chamber (1m)",
        barPct: 34,
      },
    ],
    upgrades: [
      {
        key: "gpu",
        label: "GRAPHICS (GPU)",
        slotIndex: 1,
        options: [
          {
            id: "5090",
            name: "NVIDIA GeForce RTX 5090 32GB",
            detail: "Included · Flagship 4K / AI",
            delta: 0,
          },
          {
            id: "5080",
            name: "NVIDIA GeForce RTX 5080 16GB",
            detail: "16GB GDDR7 · 58°C Load",
            delta: -850,
            wattDelta: -90,
          },
        ],
      },
      {
        key: "cpu",
        label: "PROCESSOR (CPU)",
        slotIndex: 2,
        options: [
          {
            id: "9950x3d",
            name: "AMD Ryzen 9 9950X3D",
            detail: "Included · 16C / 32T 3D V-Cache",
            delta: 0,
          },
          {
            id: "9800x3d",
            name: "AMD Ryzen 7 9800X3D",
            detail: "8C / 16T Pure Gaming Spec",
            delta: -220,
            wattDelta: -50,
          },
        ],
      },
      {
        key: "cooling",
        label: "COOLING",
        slotIndex: 4,
        options: [
          {
            id: "aio360",
            name: "GW Custom 360mm Silent AIO",
            detail: "Included · 24 dBA Acoustic Floor",
            delta: 0,
          },
          {
            id: "hardline",
            name: "Hardline Custom Liquid Loop",
            detail: "CNC Distro Plate · Dual-Loop",
            delta: 650,
          },
        ],
      },
      {
        key: "ram",
        label: "MEMORY (RAM)",
        slotIndex: 5,
        options: [
          {
            id: "64gb",
            name: "64GB DDR5-6400 CL30",
            detail: "Included · 2x32GB EXPO",
            delta: 0,
          },
          {
            id: "128gb",
            name: "128GB DDR5-6000 Workstation",
            detail: "4x32GB High-Capacity Kit",
            delta: 340,
          },
        ],
      },
      {
        key: "storage",
        label: "STORAGE (NVME)",
        slotIndex: 6,
        options: [
          {
            id: "4tb",
            name: "4TB Crucial T705 Gen5 NVMe",
            detail: "Included · 14,100 MB/s Read",
            delta: 0,
          },
          {
            id: "8tb",
            name: "8TB Dual Gen5 RAID-0",
            detail: "Dual 4TB M.2 Array",
            delta: 490,
          },
        ],
      },
    ],
  },
  {
    slug: "gw-03-monolith",
    id: "GW-03 // MONOLITH",
    name: "MONOLITH AI",
    tagline:
      "Dual-GPU Threadripper powerhouse built for local LLM training, multi-node CUDA compute, and heavy 3D rendering.",
    basePrice: 8950,
    badge: "28 dBA",
    acousticDba: 28,
    peakTempC: 62,
    powerDrawW: 1180,
    image: "/images/pc-monolith.png",
    cardSpecs: [
      "Dual RTX 5090 · Threadripper 7970X",
      "128GB ECC DDR5 · 8TB RAID-0 NVMe",
    ],
    homeCategories: ["All Builds", "AI / Render"],
    prebuildCategories: ["All", "AI / Render"],
    specs8: [
      {
        slot: "01 CHASSIS",
        label: "Chassis",
        part: "GAMERZWORKSHOP GW-03 Monolith Full-Tower",
        detail: "Extended E-ATX · Dual-GPU Airflow Matrix",
      },
      {
        slot: "02 GRAPHICS",
        label: "GPU",
        part: "Dual NVIDIA GeForce RTX 5090 (64GB Total VRAM)",
        detail: "2x 32GB GDDR7 · Custom Spaced Airflow",
      },
      {
        slot: "03 PROCESSOR",
        label: "CPU",
        part: "AMD Ryzen Threadripper 7970X",
        detail: "32 Cores / 64 Threads · 5.3 GHz Boost",
      },
      {
        slot: "04 MOTHERBOARD",
        label: "Motherboard",
        part: "ASUS Pro WS TRX50-SAGE WiFi",
        detail: "sTR5 · Dual 10GbE · 3x PCIe 5.0 x16",
      },
      {
        slot: "05 COOLING",
        label: "Cooling",
        part: "Dual-Loop 420mm Workstation Cooling",
        detail: "High-Static-Pressure Industrial PWM",
      },
      {
        slot: "06 MEMORY",
        label: "RAM",
        part: "128GB ECC Registered DDR5-6000",
        detail: "Quad-Channel Server-Grade Reliability",
      },
      {
        slot: "07 STORAGE",
        label: "Storage",
        part: "8TB RAID-0 Gen5 NVMe Scratch Array",
        detail: "Dual 4TB Crucial T705 M.2",
      },
      {
        slot: "08 POWER SUPPLY",
        label: "PSU",
        part: "Seasonic PRIME TX-1600 1600W Titanium",
        detail: "Dual 12V-2x6 · 80+ Titanium Efficiency",
      },
    ],
    benchmarks: [
      {
        label: "LLM TOKEN THROUGHPUT",
        value: "142 tok/s",
        sublabel: "Llama-3 70B Q4 · 64GB Combined VRAM",
        barPct: 98,
      },
      {
        label: "BLENDER / AI RENDER",
        value: "22,100",
        sublabel: "Dual-GPU Blender OpenData Score",
        barPct: 100,
      },
      {
        label: "ACOUSTIC LOAD",
        value: "28 dBA",
        sublabel: "Sustained Compute Load (1m)",
        barPct: 42,
      },
    ],
    upgrades: [
      {
        key: "ram",
        label: "MEMORY (RAM)",
        slotIndex: 5,
        options: [
          {
            id: "128gb",
            name: "128GB ECC Registered DDR5",
            detail: "Included · Quad-Channel",
            delta: 0,
          },
          {
            id: "256gb",
            name: "256GB ECC Registered DDR5",
            detail: "Quad-Channel 4x64GB AI Capacity",
            delta: 1150,
          },
        ],
      },
      {
        key: "storage",
        label: "STORAGE (NVME)",
        slotIndex: 6,
        options: [
          {
            id: "8tb",
            name: "8TB RAID-0 Gen5 NVMe",
            detail: "Included · Dual 4TB",
            delta: 0,
          },
          {
            id: "16tb",
            name: "16TB Enterprise U.3 + Gen5 Array",
            detail: "Massive Local Dataset Storage",
            delta: 980,
          },
        ],
      },
    ],
  },
  {
    slug: "gw-04-compact",
    id: "GW-04 // COMPACT SFF",
    name: "COMPACT SFF",
    tagline:
      "9.9-liter CNC anodized aluminum small-form-factor rig delivering full desktop power on any minimalist desk.",
    basePrice: 2890,
    badge: "23 dBA",
    acousticDba: 23,
    peakTempC: 59,
    powerDrawW: 460,
    image: "/images/pc-sff.png",
    cardSpecs: [
      "RTX 5070 Ti 16GB · Ryzen 7 9800X3D",
      "32GB DDR5-6000 · 9.9L Aluminum ITX",
    ],
    homeCategories: ["All Builds", "4K Gaming"],
    prebuildCategories: ["All", "4K Gaming", "Compact SFF"],
    specs8: [
      {
        slot: "01 CHASSIS",
        label: "Chassis",
        part: "FormD T1 v2.1 CNC Anodized Black (9.95L)",
        detail: "Machined 6061 Aluminum · SFF Sandwich Layout",
      },
      {
        slot: "02 GRAPHICS",
        label: "GPU",
        part: "NVIDIA GeForce RTX 5070 Ti 16GB",
        detail: "16GB GDDR7 · 1440p / 4K High-Refresh",
      },
      {
        slot: "03 PROCESSOR",
        label: "CPU",
        part: "AMD Ryzen 7 9800X3D",
        detail: "8 Cores / 16 Threads · 5.2 GHz · 3D V-Cache",
      },
      {
        slot: "04 MOTHERBOARD",
        label: "Motherboard",
        part: "ASUS ROG Strix B850-I Gaming WiFi",
        detail: "Mini-ITX · AM5 · PCIe 5.0",
      },
      {
        slot: "05 COOLING",
        label: "Cooling",
        part: "240mm Slim SFF Custom AIO",
        detail: "Noctua NF-A12x15 / A12x25 Chromax",
      },
      {
        slot: "06 MEMORY",
        label: "RAM",
        part: "32GB (2x16GB) DDR5-6000 CL30",
        detail: "Low-Profile Matte Black",
      },
      {
        slot: "07 STORAGE",
        label: "Storage",
        part: "2TB WD Black SN850X Gen4 NVMe",
        detail: "7,300 MB/s Sequential Read",
      },
      {
        slot: "08 POWER SUPPLY",
        label: "PSU",
        part: "Corsair SF1000 (2024) 1000W SFX Platinum",
        detail: "Custom Ultra-Short Silicone Cables",
      },
    ],
    benchmarks: [
      {
        label: "4K ULTRA GAMING",
        value: "132 FPS",
        sublabel: "1440p 240Hz / 4K Ultra Ready",
        barPct: 76,
      },
      {
        label: "BLENDER / AI RENDER",
        value: "5,420",
        sublabel: "Blender OpenData GPU Score",
        barPct: 68,
      },
      {
        label: "ACOUSTIC LOAD",
        value: "23 dBA",
        sublabel: "Compact Desk-Level Acoustics (1m)",
        barPct: 32,
      },
    ],
    upgrades: [
      {
        key: "gpu",
        label: "GRAPHICS (GPU)",
        slotIndex: 1,
        options: [
          {
            id: "5070ti",
            name: "NVIDIA GeForce RTX 5070 Ti 16GB",
            detail: "Included · 16GB GDDR7",
            delta: 0,
          },
          {
            id: "5080",
            name: "NVIDIA GeForce RTX 5080 16GB",
            detail: "SFF-Compatible Flagship Upgrade",
            delta: 380,
            wattDelta: 75,
          },
        ],
      },
      {
        key: "ram",
        label: "MEMORY (RAM)",
        slotIndex: 5,
        options: [
          {
            id: "32gb",
            name: "32GB DDR5-6000 CL30",
            detail: "Included · 2x16GB",
            delta: 0,
          },
          {
            id: "64gb",
            name: "64GB DDR5-6000 CL30",
            detail: "Creator SFF Capacity",
            delta: 140,
          },
        ],
      },
      {
        key: "storage",
        label: "STORAGE (NVME)",
        slotIndex: 6,
        options: [
          {
            id: "2tb",
            name: "2TB SN850X Gen4 NVMe",
            detail: "Included · 7,300 MB/s",
            delta: 0,
          },
          {
            id: "4tb",
            name: "4TB Samsung 990 Pro NVMe",
            detail: "Double High-Speed Capacity",
            delta: 190,
          },
        ],
      },
    ],
  },
];

export function getPrebuildBySlug(slug: string): PrebuildModel | undefined {
  return PREBUILDS_DATA.find((p) => p.slug === slug);
}
