"use client";

import React, { createContext, useContext, useState } from "react";
import {
  COMPONENTS,
  ComponentItem,
  USE_CASE_PRESETS,
} from "@/data/catalog";

export type BuildSelection = Record<ComponentItem["category"], ComponentItem>;

export interface CartItem {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  image: string;
  qty: number;
  selection?: BuildSelection;
}

function resolvePresetSelection(presetId?: string): BuildSelection {
  const preset =
    USE_CASE_PRESETS.find((p) => p.id === presetId) ?? USE_CASE_PRESETS[0];
  const findPart = (id: string, cat: ComponentItem["category"]) =>
    COMPONENTS.find((c) => c.id === id) ??
    COMPONENTS.find((c) => c.category === cat)!;

  return {
    cpu: findPart(preset.partIds.cpu, "cpu"),
    motherboard: findPart(preset.partIds.motherboard, "motherboard"),
    gpu: findPart(preset.partIds.gpu, "gpu"),
    ram: findPart(preset.partIds.ram, "ram"),
    storage: findPart(preset.partIds.storage, "storage"),
    cooling: findPart(preset.partIds.cooling, "cooling"),
    psu: findPart(preset.partIds.psu, "psu"),
    case: findPart(preset.partIds.case, "case"),
  };
}

interface StoreContextValue {
  build: BuildSelection;
  setPart: (cat: ComponentItem["category"], part: ComponentItem) => void;
  loadPresetById: (presetId: string) => void;
  loadCustomIds: (ids: Record<ComponentItem["category"], string>) => void;
  totalBuildPrice: number;
  cart: CartItem[];
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  isConsultOpen: boolean;
  setConsultOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, "qty">) => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, delta: number) => void;
  cartCount: number;
  cartSubtotal: number;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [build, setBuild] = useState<BuildSelection>(() =>
    resolvePresetSelection("preset-gaming-4k")
  );
  const [cart, setCart] = useState<CartItem[]>([
    {
      id: "initial-monolith",
      title: "Atelier Monolith 5080 Custom",
      subtitle: "Ryzen 7 9800X3D · RTX 5080 OC · 32GB DDR5 · 360mm Loop",
      price: 2644,
      image: "/images/build-gaming.webp",
      qty: 1,
    },
  ]);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isConsultOpen, setConsultOpen] = useState(false);

  const setPart = (cat: ComponentItem["category"], part: ComponentItem) => {
    setBuild((prev) => ({ ...prev, [cat]: part }));
  };

  const loadPresetById = (presetId: string) => {
    setBuild(resolvePresetSelection(presetId));
  };

  const loadCustomIds = (ids: Record<ComponentItem["category"], string>) => {
    const findPart = (id: string, cat: ComponentItem["category"]) =>
      COMPONENTS.find((c) => c.id === id) ??
      COMPONENTS.find((c) => c.category === cat)!;
    setBuild({
      cpu: findPart(ids.cpu, "cpu"),
      motherboard: findPart(ids.motherboard, "motherboard"),
      gpu: findPart(ids.gpu, "gpu"),
      ram: findPart(ids.ram, "ram"),
      storage: findPart(ids.storage, "storage"),
      cooling: findPart(ids.cooling, "cooling"),
      psu: findPart(ids.psu, "psu"),
      case: findPart(ids.case, "case"),
    });
  };

  const totalBuildPrice =
    Object.values(build).reduce((acc, item) => acc + item.price, 0) + 199; // $199 assembly, cable combing, 24h burn-in & Instapak insurance

  const addToCart = (item: Omit<CartItem, "qty">) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { ...item, qty: 1 }];
    });
    setCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const cartCount = cart.reduce((acc, c) => acc + c.qty, 0);
  const cartSubtotal = cart.reduce((acc, c) => acc + c.price * c.qty, 0);

  return (
    <StoreContext.Provider
      value={{
        build,
        setPart,
        loadPresetById,
        loadCustomIds,
        totalBuildPrice,
        cart,
        isCartOpen,
        setCartOpen,
        isSearchOpen,
        setSearchOpen,
        isConsultOpen,
        setConsultOpen,
        addToCart,
        removeFromCart,
        updateQty,
        cartCount,
        cartSubtotal,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
