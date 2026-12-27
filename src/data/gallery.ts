export type GalleryCategory = "All" | "Custom Builds" | "Gaming Centre" | "Setup";

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  category: Exclude<GalleryCategory, "All">;
  serial: string;
  span: string;
}

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  "All",
  "Custom Builds",
  "Gaming Centre",
  "Setup",
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "build-01",
    src: "/gallery/build-01.jpg",
    alt: "RTX 5090 Custom Build — Client Delivery",
    caption: "RTX 5090 · Ryzen 9 9950X3D · 24h Burn-In Verified",
    category: "Custom Builds",
    serial: "UNIT #GW-0942 // GAYA",
    span: "lg:col-span-6",
  },
  {
    id: "build-02",
    src: "/gallery/build-02.jpg",
    alt: "CNC Brushed Aluminum Workstation Chassis",
    caption: "Matte-black anodized chassis with custom laminar airflow",
    category: "Custom Builds",
    serial: "UNIT #GW-0938 // PATNA",
    span: "lg:col-span-3",
  },
  {
    id: "build-03",
    src: "/gallery/build-03.jpg",
    alt: "Custom Sleeved Power Cables & Routing",
    caption: "Hand-combed paracord leads & zero cable clutter",
    category: "Custom Builds",
    serial: "UNIT #GW-0921 // RANCHI",
    span: "lg:col-span-3",
  },
  {
    id: "build-04",
    src: "/gallery/build-04.jpg",
    alt: "360Hz Esports Arena Station",
    caption: "GAMERZWORKSHOP 360Hz QD-OLED tournament bay",
    category: "Gaming Centre",
    serial: "ARENA // PRO ZONE",
    span: "lg:col-span-4",
  },
  {
    id: "build-05",
    src: "/gallery/build-05.jpg",
    alt: "Flagship Dual-Display Creator Desk Setup",
    caption: "Full desk calibration & silent workstation acoustics",
    category: "Setup",
    serial: "SETUP #GW-0914 // DELHI",
    span: "lg:col-span-4",
  },
  {
    id: "build-06",
    src: "/gallery/build-06.jpg",
    alt: "Triple-Fan GPU Thermal Architecture",
    caption: "Zero-sag GPU bracket & under-load thermal tuning",
    category: "Custom Builds",
    serial: "UNIT #GW-0905 // GAYA",
    span: "lg:col-span-4",
  },
  {
    id: "build-07",
    src: "/gallery/build-07.jpg",
    alt: "360mm Silent Liquid Cooling Loop",
    caption: "Custom PWM fan curve locked under 24 dBA",
    category: "Gaming Centre",
    serial: "ARENA // BOOTCAMP SUITE",
    span: "lg:col-span-6",
  },
  {
    id: "build-08",
    src: "/gallery/build-08.jpg",
    alt: "X870E Workstation Motherboard Assembly",
    caption: "EXPO memory validation & clean VRM heatsink airflow",
    category: "Setup",
    serial: "SETUP #GW-0899 // KOLKATA",
    span: "lg:col-span-6",
  },
];
