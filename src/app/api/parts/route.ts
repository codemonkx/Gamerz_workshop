import { NextRequest, NextResponse } from "next/server";

export type PartCategory =
  | "case"
  | "video-card"
  | "cpu"
  | "motherboard"
  | "cpu-cooler"
  | "memory"
  | "internal-hard-drive"
  | "power-supply";

export interface PartItem {
  id: string;
  name: string;
  specs: string;
  price: string;
  watts: number;
  category: PartCategory;
}

const VALID_CATEGORIES = new Set<PartCategory>([
  "case",
  "video-card",
  "cpu",
  "motherboard",
  "cpu-cooler",
  "memory",
  "internal-hard-drive",
  "power-supply",
]);

const CURATED_PARTS: Record<PartCategory, PartItem[]> = {
  case: [
    {
      id: "cur-case-1",
      name: "GAMERZWORKSHOP GW-02 Apex Mid-Tower",
      specs: "ATX / CNC Brushed Aluminum · 4mm Tempered Glass · 360mm Rad",
      price: "$289",
      watts: 0,
      category: "case",
    },
    {
      id: "cur-case-2",
      name: "Lian Li O11 Vision Compact Matte Black",
      specs: "ATX / Dual-Chamber · 3-Sided Tempered Glass · 360mm Rad",
      price: "$129",
      watts: 0,
      category: "case",
    },
    {
      id: "cur-case-3",
      name: "Fractal Design North XL Charcoal",
      specs: "E-ATX / Fine Mesh + Walnut Trim · High-Airflow",
      price: "$179",
      watts: 0,
      category: "case",
    },
    {
      id: "cur-case-4",
      name: "FormD T1 v2.1 CNC Anodized Black",
      specs: "Mini-ITX · 9.95L SFF · Triple-Slot GPU Support",
      price: "$215",
      watts: 0,
      category: "case",
    },
    {
      id: "cur-case-5",
      name: "GAMERZWORKSHOP GW-03 Monolith Workstation",
      specs: "E-ATX / Dual-GPU Industrial Frame · Dual 420mm Rad",
      price: "$420",
      watts: 0,
      category: "case",
    },
  ],
  "video-card": [
    {
      id: "cur-gpu-1",
      name: "NVIDIA GeForce RTX 5090 Founders Edition",
      specs: "32GB GDDR7 · 2407 MHz Boost · 4K 240Hz / AI Compute",
      price: "$1,999",
      watts: 450,
      category: "video-card",
    },
    {
      id: "cur-gpu-2",
      name: "ASUS ROG Astral GeForce RTX 5090 OC",
      specs: "32GB GDDR7 · Quad-Fan Vapor Chamber · Matte Black",
      price: "$2,499",
      watts: 480,
      category: "video-card",
    },
    {
      id: "cur-gpu-3",
      name: "NVIDIA GeForce RTX 5080 16GB",
      specs: "16GB GDDR7 · 2617 MHz Boost · 4K Ultra Gaming",
      price: "$999",
      watts: 360,
      category: "video-card",
    },
    {
      id: "cur-gpu-4",
      name: "NVIDIA GeForce RTX 5070 Ti 16GB",
      specs: "16GB GDDR7 · 2452 MHz Boost · 1440p High-Refresh",
      price: "$749",
      watts: 285,
      category: "video-card",
    },
    {
      id: "cur-gpu-5",
      name: "NVIDIA RTX 6000 Ada Generation",
      specs: "48GB ECC GDDR6 · Blower Workstation · Dual-Slot",
      price: "Quote on Request",
      watts: 300,
      category: "video-card",
    },
  ],
  cpu: [
    {
      id: "cur-cpu-1",
      name: "AMD Ryzen 9 9950X3D",
      specs: "16 Cores / 32 Threads · 5.7 GHz Boost · 144MB 3D V-Cache",
      price: "$699",
      watts: 170,
      category: "cpu",
    },
    {
      id: "cur-cpu-2",
      name: "AMD Ryzen 7 9800X3D",
      specs: "8 Cores / 16 Threads · 5.2 GHz Boost · 3D V-Cache",
      price: "$479",
      watts: 120,
      category: "cpu",
    },
    {
      id: "cur-cpu-3",
      name: "AMD Ryzen 9 9950X",
      specs: "16 Cores / 32 Threads · 5.7 GHz Boost · Creator & Render",
      price: "$599",
      watts: 170,
      category: "cpu",
    },
    {
      id: "cur-cpu-4",
      name: "Intel Core Ultra 9 285K",
      specs: "24 Cores (8P+16E) · 5.7 GHz Boost · LGA1851",
      price: "$589",
      watts: 210,
      category: "cpu",
    },
    {
      id: "cur-cpu-5",
      name: "AMD Ryzen Threadripper 7970X",
      specs: "32 Cores / 64 Threads · 5.3 GHz Boost · sTR5 Workstation",
      price: "$2,499",
      watts: 350,
      category: "cpu",
    },
  ],
  motherboard: [
    {
      id: "cur-mobo-1",
      name: "ASUS ROG Crosshair X870E Hero",
      specs: "AM5 · ATX · DDR5 · Dual PCIe 5.0 · Wi-Fi 7",
      price: "$699",
      watts: 45,
      category: "motherboard",
    },
    {
      id: "cur-mobo-2",
      name: "ASUS ProArt X870E-Creator WiFi",
      specs: "AM5 · ATX · Dual USB4 · 10GbE LAN · Matte Stealth",
      price: "$479",
      watts: 40,
      category: "motherboard",
    },
    {
      id: "cur-mobo-3",
      name: "MSI MEG Z890 ACE",
      specs: "LGA1851 · E-ATX · DDR5 · 5x M.2 · Wi-Fi 7",
      price: "$649",
      watts: 45,
      category: "motherboard",
    },
    {
      id: "cur-mobo-4",
      name: "ASUS ROG Strix B850-I Gaming WiFi",
      specs: "AM5 · Mini-ITX · DDR5 · Dual M.2 · Compact SFF",
      price: "$299",
      watts: 35,
      category: "motherboard",
    },
  ],
  "cpu-cooler": [
    {
      id: "cur-cool-1",
      name: "GW Custom 360mm Silent AIO",
      specs: "360mm Radiator · Matte Black Pump · 24 dBA Acoustic Floor",
      price: "$189",
      watts: 20,
      category: "cpu-cooler",
    },
    {
      id: "cur-cool-2",
      name: "NZXT Kraken Elite 360 Matte Black",
      specs: "360mm AIO · Static Pressure F120 Fans · Braided Tubing",
      price: "$279",
      watts: 22,
      category: "cpu-cooler",
    },
    {
      id: "cur-cool-3",
      name: "Noctua NH-D15 G2 Chromax.Black",
      specs: "Dual-Tower Air · 140mm PWM Fans · Zero Pump Noise",
      price: "$149",
      watts: 10,
      category: "cpu-cooler",
    },
    {
      id: "cur-cool-4",
      name: "Arctic Liquid Freezer III 360 Black",
      specs: "360mm AIO · 38mm Thick Radiator · VRM Fan",
      price: "$119",
      watts: 18,
      category: "cpu-cooler",
    },
  ],
  memory: [
    {
      id: "cur-ram-1",
      name: "G.Skill Flare X5 64GB (2x32GB) DDR5-6400",
      specs: "DDR5-6400 · CL30 · Low-Profile Matte Black · EXPO",
      price: "$229",
      watts: 15,
      category: "memory",
    },
    {
      id: "cur-ram-2",
      name: "Corsair Dominator Titanium 64GB DDR5-6000",
      specs: "2x32GB · CL30 · Forged Aluminum Heatspreader",
      price: "$279",
      watts: 15,
      category: "memory",
    },
    {
      id: "cur-ram-3",
      name: "G.Skill Trident Z5 Neo 32GB (2x16GB) DDR5-6000",
      specs: "DDR5-6000 · CL30 · Dual-Channel Gaming Spec",
      price: "$119",
      watts: 10,
      category: "memory",
    },
    {
      id: "cur-ram-4",
      name: "Kingston Fury Renegade 128GB (4x32GB) DDR5-6000",
      specs: "DDR5-6000 · CL32 · Workstation & AI Capacity",
      price: "$469",
      watts: 25,
      category: "memory",
    },
  ],
  "internal-hard-drive": [
    {
      id: "cur-sto-1",
      name: "Samsung 990 Pro 4TB PCIe 4.0 NVMe M.2",
      specs: "4TB · M.2-2280 · 7,450 MB/s Read · TLC NAND",
      price: "$319",
      watts: 8,
      category: "internal-hard-drive",
    },
    {
      id: "cur-sto-2",
      name: "Crucial T705 4TB PCIe Gen5 NVMe M.2",
      specs: "4TB · M.2-2280 · 14,100 MB/s Read · Gen5 Flagship",
      price: "$489",
      watts: 12,
      category: "internal-hard-drive",
    },
    {
      id: "cur-sto-3",
      name: "WD Black SN850X 2TB PCIe 4.0 NVMe M.2",
      specs: "2TB · M.2-2280 · 7,300 MB/s Read",
      price: "$149",
      watts: 7,
      category: "internal-hard-drive",
    },
    {
      id: "cur-sto-4",
      name: "Dual 4TB Crucial T705 RAID-0 (8TB Total)",
      specs: "8TB · Dual M.2 Gen5 · Sustained Scratch Disk Array",
      price: "$978",
      watts: 24,
      category: "internal-hard-drive",
    },
  ],
  "power-supply": [
    {
      id: "cur-psu-1",
      name: "Seasonic VERTEX PX-1000 1000W 80+ Platinum",
      specs: "1000W · ATX 3.1 / PCIe 5.1 · Fully Modular · 12-Yr Warranty",
      price: "$249",
      watts: 0,
      category: "power-supply",
    },
    {
      id: "cur-psu-2",
      name: "Corsair HX1200i 1200W 80+ Platinum",
      specs: "1200W · ATX 3.0 · Zero-RPM Fan Mode · Fully Modular",
      price: "$279",
      watts: 0,
      category: "power-supply",
    },
    {
      id: "cur-psu-3",
      name: "Seasonic PRIME TX-1600 1600W 80+ Titanium",
      specs: "1600W · Dual-12V-2x6 · Dual-GPU AI Workstation",
      price: "$499",
      watts: 0,
      category: "power-supply",
    },
    {
      id: "cur-psu-4",
      name: "Corsair SF1000 (2024) 1000W SFX Platinum",
      specs: "1000W · SFX Form Factor · ATX 3.1 · Compact SFF",
      price: "$229",
      watts: 0,
      category: "power-supply",
    },
  ],
};

// Server-side in-memory cache across requests
const datasetCache = new Map<PartCategory, PartItem[]>();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeRecord(raw: any, cat: PartCategory, idx: number): PartItem | null {
  if (!raw || typeof raw.name !== "string" || !raw.name.trim()) return null;

  const priceNum =
    typeof raw.price === "number" && Number.isFinite(raw.price) && raw.price > 0
      ? raw.price
      : null;
  const price = priceNum !== null ? `$${Math.round(priceNum).toLocaleString()}` : "Quote on Request";

  const parts: string[] = [];
  let watts = 0;

  switch (cat) {
    case "case":
      if (raw.type) parts.push(String(raw.type));
      if (raw.color) parts.push(String(raw.color));
      if (raw.side_panel) parts.push(`${raw.side_panel} Side Panel`);
      break;
    case "video-card":
      if (raw.chipset) parts.push(String(raw.chipset));
      if (raw.memory) parts.push(`${raw.memory}GB VRAM`);
      if (raw.boost_clock) parts.push(`${raw.boost_clock} MHz Boost`);
      watts = raw.memory >= 20 ? 400 : raw.memory >= 12 ? 280 : 210;
      break;
    case "cpu":
      if (raw.core_count) parts.push(`${raw.core_count} Cores`);
      if (raw.boost_clock) parts.push(`${raw.boost_clock} GHz Boost`);
      if (raw.tdp) {
        parts.push(`${raw.tdp}W TDP`);
        watts = Number(raw.tdp) || 125;
      } else {
        watts = 125;
      }
      break;
    case "motherboard":
      if (raw.socket) parts.push(String(raw.socket));
      if (raw.form_factor) parts.push(String(raw.form_factor));
      if (raw.max_memory) parts.push(`Max ${raw.max_memory}GB`);
      watts = 40;
      break;
    case "cpu-cooler":
      if (raw.size) parts.push(`${raw.size}mm Radiator`);
      if (raw.noise_level) parts.push(`${raw.noise_level} dBA`);
      if (raw.color) parts.push(String(raw.color));
      watts = raw.size ? 20 : 10;
      break;
    case "memory":
      if (Array.isArray(raw.speed) && raw.speed[1]) parts.push(`DDR${raw.speed[0]}-${raw.speed[1]}`);
      if (Array.isArray(raw.modules) && raw.modules[1]) {
        parts.push(`${raw.modules[0]}x${raw.modules[1]}GB`);
      }
      if (raw.cas_latency) parts.push(`CL${raw.cas_latency}`);
      watts = 15;
      break;
    case "internal-hard-drive":
      if (raw.capacity) {
        const cap = Number(raw.capacity);
        parts.push(cap >= 1000 ? `${(cap / 1000).toFixed(cap % 1000 === 0 ? 0 : 1)}TB` : `${cap}GB`);
      }
      if (raw.interface) parts.push(String(raw.interface));
      if (raw.form_factor) parts.push(String(raw.form_factor));
      watts = 8;
      break;
    case "power-supply":
      if (raw.wattage) parts.push(`${raw.wattage}W`);
      if (raw.efficiency) parts.push(`80+ ${String(raw.efficiency).toUpperCase()}`);
      if (raw.modular) parts.push(`${raw.modular} Modular`);
      break;
  }

  return {
    id: `${cat}-${idx}`,
    name: raw.name.trim(),
    specs: parts.length > 0 ? parts.join(" · ") : "Verified Open-Source Part Entry",
    price,
    watts,
    category: cat,
  };
}

async function getCategoryDataset(cat: PartCategory): Promise<PartItem[]> {
  const cached = datasetCache.get(cat);
  if (cached) return cached;

  const curated = CURATED_PARTS[cat] ?? [];

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const url = `https://raw.githubusercontent.com/docyx/pc-part-dataset/master/data/json/${cat}.json`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) {
      datasetCache.set(cat, curated);
      return curated;
    }

    const rawList = await res.json();
    if (!Array.isArray(rawList)) {
      datasetCache.set(cat, curated);
      return curated;
    }

    const normalized: PartItem[] = [...curated];
    const seen = new Set(curated.map((c) => c.name.toLowerCase()));

    for (let i = 0; i < rawList.length; i++) {
      const item = normalizeRecord(rawList[i], cat, i);
      if (item && !seen.has(item.name.toLowerCase())) {
        seen.add(item.name.toLowerCase());
        normalized.push(item);
      }
    }

    datasetCache.set(cat, normalized);
    return normalized;
  } catch {
    datasetCache.set(cat, curated);
    return curated;
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawCat = (searchParams.get("category") ?? "video-card") as PartCategory;
  const category: PartCategory = VALID_CATEGORIES.has(rawCat)
    ? rawCat
    : "video-card";
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();

  const items = await getCategoryDataset(category);
  const filtered = query
    ? items.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.specs.toLowerCase().includes(query)
      )
    : items;

  return NextResponse.json({
    category,
    totalCached: items.length,
    results: filtered.slice(0, 25),
  });
}
