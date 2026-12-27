export type StoreCategory =
  | "All"
  | "Graphics Card"
  | "Processor"
  | "RAM"
  | "Motherboard"
  | "Headset"
  | "Power Supply"
  | "Mouse"
  | "Keyboard"
  | "Monitor"
  | "Cabinet"
  | "AIO"
  | "Air Cooler"
  | "SSD"
  | "Gamepad"
  | "Laptop Cooling Pad"
  | "Mousepad"
  | "Router";

export type PartnerBrand =
  | "AMD"
  | "Intel"
  | "NVIDIA"
  | "ASUS"
  | "MSI"
  | "Corsair"
  | "NZXT";

export interface StoreProduct {
  id: string;
  title: string;
  brand: PartnerBrand;
  category: Exclude<StoreCategory, "All">;
  spec: string;
  priceInr: number;
  inStock: boolean;
  image: string;
  badge?: string;
}

export const STORE_CATEGORIES: StoreCategory[] = [
  "All",
  "Graphics Card",
  "Processor",
  "RAM",
  "Motherboard",
  "Headset",
  "Power Supply",
  "Mouse",
  "Keyboard",
  "Monitor",
  "Cabinet",
  "AIO",
  "Air Cooler",
  "SSD",
  "Gamepad",
  "Laptop Cooling Pad",
  "Mousepad",
  "Router",
];

export const PARTNER_BRANDS: Array<{
  id: PartnerBrand;
  tagline: string;
}> = [
  { id: "AMD", tagline: "Ryzen 9000X3D" },
  { id: "Intel", tagline: "Core Ultra" },
  { id: "NVIDIA", tagline: "GeForce RTX 50" },
  { id: "ASUS", tagline: "ROG & ProArt" },
  { id: "MSI", tagline: "MEG & QD-OLED" },
  { id: "Corsair", tagline: "Dominator & RMx" },
  { id: "NZXT", tagline: "Kraken & H-Series" },
];

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: "nvidia-rtx-5090",
    title: "NVIDIA GeForce RTX 5090 32GB",
    brand: "NVIDIA",
    category: "Graphics Card",
    spec: "32GB GDDR7 · Blackwell Architecture · DLSS 4",
    priceInr: 215000,
    inStock: true,
    image: "/images/gpu-light.jpg",
    badge: "FLAGSHIP",
  },
  {
    id: "asus-rog-5080",
    title: "ASUS ROG Astral RTX 5080 OC",
    brand: "ASUS",
    category: "Graphics Card",
    spec: "16GB GDDR7 · Quad-Fan Vapor Chamber · 2.7 GHz",
    priceInr: 124900,
    inStock: true,
    image: "/images/gallery-gpu.jpg",
  },
  {
    id: "amd-9950x3d",
    title: "AMD Ryzen 9 9950X3D",
    brand: "AMD",
    category: "Processor",
    spec: "16 Cores / 32 Threads · 5.7 GHz · 144MB 3D V-Cache",
    priceInr: 68500,
    inStock: true,
    image: "/images/mobo-light.jpg",
  },
  {
    id: "intel-285k",
    title: "Intel Core Ultra 9 285K",
    brand: "Intel",
    category: "Processor",
    spec: "24 Cores · 5.7 GHz Max Turbo · LGA1851",
    priceInr: 58900,
    inStock: true,
    image: "/images/mobo-light.jpg",
  },
  {
    id: "corsair-dominator-64",
    title: "Corsair Dominator Titanium 64GB DDR5",
    brand: "Corsair",
    category: "RAM",
    spec: "2×32GB DDR5-6000 CL30 · EXPO & XMP 3.0",
    priceInr: 26800,
    inStock: true,
    image: "/images/gallery-cables.jpg",
  },
  {
    id: "msi-x870e-carbon",
    title: "MSI MPG X870E Carbon WiFi",
    brand: "MSI",
    category: "Motherboard",
    spec: "AM5 · Dual USB4 · PCIe 5.0 · 18+2+1 Phase VRM",
    priceInr: 49500,
    inStock: false,
    image: "/images/gallery-chassis.jpg",
  },
  {
    id: "asus-pg32ucdm",
    title: 'ASUS ROG Swift OLED 32" 4K',
    brand: "ASUS",
    category: "Monitor",
    spec: "3840×2160 QD-OLED · 240Hz · 0.03ms GTG",
    priceInr: 118000,
    inStock: true,
    image: "/images/gallery-desk.jpg",
  },
  {
    id: "msi-321urx",
    title: 'MSI MPG 321URX QD-OLED 32"',
    brand: "MSI",
    category: "Monitor",
    spec: "4K 240Hz · Graphene Heatsink · 90W USB-C PD",
    priceInr: 94500,
    inStock: true,
    image: "/images/gallery-desk.jpg",
  },
  {
    id: "nzxt-h9-flow",
    title: "NZXT H9 Flow Matte Black",
    brand: "NZXT",
    category: "Cabinet",
    spec: "Dual-Chamber Mid-Tower · Tempered Glass · 360mm Support",
    priceInr: 15990,
    inStock: true,
    image: "/images/pc-apex.png",
  },
  {
    id: "corsair-k70-pro",
    title: "Corsair K70 PRO TKL Magnetic",
    brand: "Corsair",
    category: "Keyboard",
    spec: "MGX Hall-Effect Switches · Rapid Trigger · 8000Hz",
    priceInr: 16490,
    inStock: true,
    image: "/images/gallery-cables.jpg",
  },
  {
    id: "nzxt-kraken-360",
    title: "NZXT Kraken Elite 360 Black",
    brand: "NZXT",
    category: "AIO",
    spec: '360mm Radiator · 2.72" IPS LCD · 24 dBA Quiet Pump',
    priceInr: 26500,
    inStock: true,
    image: "/images/cooling-light.jpg",
  },
  {
    id: "corsair-rm1000x",
    title: "Corsair RM1000x Shift ATX 3.1",
    brand: "Corsair",
    category: "Power Supply",
    spec: "1000W 80+ Gold · Side Modular · Zero-RPM Fan",
    priceInr: 18900,
    inStock: false,
    image: "/images/gallery-cables.jpg",
  },
  {
    id: "asus-rog-rapture-gt",
    title: "ASUS ROG Rapture GT-AX6000",
    brand: "ASUS",
    category: "Router",
    spec: "Dual-Band WiFi 6 · Dual 2.5G Ports · Low-Latency Gaming",
    priceInr: 28900,
    inStock: true,
    image: "/images/pc-sff.png",
  },
  {
    id: "corsair-mp700-pro",
    title: "Corsair MP700 PRO 2TB Gen5 SSD",
    brand: "Corsair",
    category: "SSD",
    spec: "PCIe 5.0 NVMe M.2 · 12,400 MB/s Sequential Read",
    priceInr: 24500,
    inStock: true,
    image: "/images/mobo-light.jpg",
  },
];

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
