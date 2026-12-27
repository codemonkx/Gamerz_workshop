"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "next-view-transitions";
import {
  CheckCircle2,
  ExternalLink,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  PARTNER_BRANDS,
  STORE_CATEGORIES,
  STORE_PRODUCTS,
  formatInr,
  type PartnerBrand,
  type StoreCategory,
  type StoreProduct,
} from "@/lib/storeCatalog";
import { WORKSHOP_INFO } from "@/lib/workshop";
import { indianPincodeSchema, storeOrderSchema } from "@/lib/validation";

interface StoreCartEntry {
  product: StoreProduct;
  qty: number;
}

const MAX_PRICE_INR = 750000;
const MIN_PRICE_INR = 15000;

export default function StorePage() {
  const [products, setProducts] = useState<StoreProduct[]>(STORE_PRODUCTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<StoreCategory>("All");
  const [selectedBrand, setSelectedBrand] = useState<PartnerBrand | "All">(
    "All"
  );

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("brand");
    if (param && PARTNER_BRANDS.some((b) => b.id === param)) {
      setSelectedBrand(param as PartnerBrand);
    }

    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.source === "postgresql" && Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      })
      .catch(() => {});
  }, []);
  const [maxPrice, setMaxPrice] = useState<number>(MAX_PRICE_INR);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Slide-out cart drawer state
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<StoreCartEntry[]>([]);
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutPhone, setCheckoutPhone] = useState("");
  const [checkoutErrors, setCheckoutErrors] = useState<{
    customerName?: string;
    customerPhone?: string;
    pincode?: string;
    general?: string;
  }>({});
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderPlacedId, setOrderPlacedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== "All" && p.category !== selectedCategory) {
        return false;
      }
      if (selectedBrand !== "All" && p.brand !== selectedBrand) {
        return false;
      }
      if (p.priceInr > maxPrice) {
        return false;
      }
      if (inStockOnly && !p.inStock) {
        return false;
      }
      if (q) {
        const hay = `${p.title} ${p.brand} ${p.category} ${p.spec}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [searchQuery, selectedCategory, selectedBrand, maxPrice, inStockOnly]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.qty, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () =>
      cartItems.reduce((sum, item) => sum + item.product.priceInr * item.qty, 0),
    [cartItems]
  );

  const addToCart = (product: StoreProduct) => {
    setOrderPlacedId(null);
    setCartItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    setCartOpen(true);
  };

  const updateCartQty = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) => (i.product.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeFromCart = (id: string) => {
    setCartItems((prev) => prev.filter((i) => i.product.id !== id));
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = indianPincodeSchema.safeParse(pincode);
    if (!parsed.success) {
      setPincodeResult({
        valid: false,
        message: parsed.error.issues[0]?.message ?? "Enter a valid 6-digit Indian pincode.",
      });
      return;
    }
    const cleaned = parsed.data;
    setCheckoutErrors((prev) => ({ ...prev, pincode: undefined }));
    if (cleaned.startsWith("823")) {
      setPincodeResult({
        valid: true,
        message: `Express Gaya Studio Delivery to ${cleaned}: 1–2 business days · Insured.`,
      });
    } else {
      setPincodeResult({
        valid: true,
        message: `PAN India Insured Air Freight to ${cleaned}: 3–5 business days.`,
      });
    }
  };

  const handleCheckout = async () => {
    setCheckoutErrors({});
    const payload = {
      items: cartItems.map((i) => ({
        productId: i.product.id,
        title: i.product.title,
        qty: i.qty,
        priceInr: i.product.priceInr,
      })),
      pincode,
      customerName: checkoutName,
      customerPhone: checkoutPhone,
      totalInr: cartSubtotal,
    };

    const parsed = storeOrderSchema.safeParse(payload);
    if (!parsed.success) {
      const errs = parsed.error.flatten().fieldErrors;
      setCheckoutErrors({
        customerName: errs.customerName?.[0],
        customerPhone: errs.customerPhone?.[0],
        pincode: errs.pincode?.[0],
        general: errs.items?.[0],
      });
      return;
    }

    setIsCheckingOut(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json();
      if (!res.ok) {
        setCheckoutErrors({ general: json.error || "Unable to place order." });
        return;
      }

      await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountInr: cartSubtotal,
          purpose: "store_order",
          referenceId: json.orderRef,
        }),
      });

      setOrderPlacedId(json.orderRef);
    } catch {
      setCheckoutErrors({ general: "Network error. Please try again." });
    } finally {
      setIsCheckingOut(false);
    }
  };

  const buildProductWhatsAppUrl = (p: StoreProduct) => {
    const text = [
      `*${WORKSHOP_INFO.name} — Quick Order Inquiry*`,
      `Product: ${p.title}`,
      `Brand: ${p.brand}`,
      `Spec: ${p.spec}`,
      `Price: ${formatInr(p.priceInr)}`,
      `Delivery: PAN India Insured Shipping`,
    ].join("\n");
    return `https://wa.me/${WORKSHOP_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  const buildCartWhatsAppUrl = () => {
    const lines = [
      `*${WORKSHOP_INFO.name} — Store Order Checkout*`,
      ...cartItems.map(
        (i) =>
          `• ${i.qty}× ${i.product.title} — ${formatInr(i.product.priceInr * i.qty)}`
      ),
      "",
      `Subtotal: ${formatInr(cartSubtotal)}`,
      ...(pincode.trim() ? [`Delivery Pincode: ${pincode.trim()}`] : []),
    ];
    return `https://wa.me/${WORKSHOP_INFO.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedBrand("All");
    setMaxPrice(MAX_PRICE_INR);
    setInStockOnly(false);
  };

  const renderFilterControls = () => (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <p className="text-[12px] font-semibold text-[#52525B]">Category</p>
        <div
          data-lenis-prevent
          className="mt-2.5 flex max-h-[300px] flex-col gap-0.5 overflow-y-auto overscroll-contain pr-1"
        >
          {STORE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-1.5 text-left text-[13px] transition-colors ${
                  active
                    ? "bg-[#0A0A0B] font-semibold text-white"
                    : "text-[#3F3F46] hover:bg-[#EAECEF] hover:text-[#0A0A0B]"
                }`}
              >
                <span>{cat}</span>
                {active && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#DC1F3B]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Brand */}
      <div className="border-t border-[#0A0A0B]/10 pt-5">
        <p className="text-[12px] font-semibold text-[#52525B]">Brand</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedBrand("All")}
            className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
              selectedBrand === "All"
                ? "bg-[#0A0A0B] text-white"
                : "bg-white text-[#3F3F46] hover:text-[#0A0A0B]"
            }`}
          >
            All
          </button>
          {PARTNER_BRANDS.map((b) => {
            const active = selectedBrand === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() =>
                  setSelectedBrand((prev) => (prev === b.id ? "All" : b.id))
                }
                className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                  active
                    ? "bg-[#0A0A0B] text-white"
                    : "bg-white text-[#3F3F46] hover:text-[#0A0A0B]"
                }`}
              >
                {b.id}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Slider */}
      <div className="border-t border-[#0A0A0B]/10 pt-5">
        <div className="flex items-center justify-between">
          <p className="text-[12px] font-semibold text-[#52525B]">Max price</p>
          <span className="text-[13px] font-bold text-[#0A0A0B] tabular-nums">
            {formatInr(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={MIN_PRICE_INR}
          max={MAX_PRICE_INR}
          step={5000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum price in INR"
          className="mt-3 w-full cursor-pointer accent-[#0A0A0B]"
        />
        <div className="mt-1 flex justify-between text-[11.5px] text-[#52525B] tabular-nums">
          <span>{formatInr(MIN_PRICE_INR)}</span>
          <span>{formatInr(MAX_PRICE_INR)}</span>
        </div>
      </div>

      {/* In Stock Only Toggle */}
      <div className="border-t border-[#0A0A0B]/10 pt-5">
        <button
          type="button"
          role="switch"
          aria-checked={inStockOnly}
          onClick={() => setInStockOnly((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
        >
          <div>
            <p className="text-[13.5px] font-semibold text-[#0A0A0B]">
              In stock only
            </p>
            <p className="text-[12px] text-[#52525B]">Ready to dispatch</p>
          </div>
          <span
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              inStockOnly ? "bg-[#0A0A0B]" : "bg-[#0A0A0B]/15"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                inStockOnly ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </span>
        </button>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full cursor-pointer rounded-full bg-white py-2.5 text-[12.5px] font-semibold text-[#0A0A0B] ring-1 ring-[#0A0A0B]/12 transition-colors hover:ring-[#0A0A0B]"
      >
        Reset filters
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-white font-sans text-[#0A0A0B]">
      {/* 1. CLEAN STUDIO HEADER & SEARCH */}
      <section className="border-b border-[#0A0A0B]/10 bg-white pb-10 pt-28 lg:pt-32">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[13px] font-semibold text-[#DC1F3B]">
                Authorized components &amp; peripherals
              </p>
              <h1 className="mt-2 text-[clamp(2.4rem,4.4vw,3.9rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#0A0A0B]">
                Hardware store.
              </h1>
              <p className="mt-2.5 max-w-[56ch] text-[16px] leading-[1.55] text-[#3F3F46]">
                Genuine GPUs, CPUs, OLED monitors, and studio peripherals with
                GST billing and insured pan-India shipping.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex h-12 shrink-0 cursor-pointer items-center gap-2.5 self-start rounded-full bg-[#0A0A0B] px-6 text-[13.5px] font-semibold text-white transition-transform hover:scale-[1.02] lg:self-auto"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Cart ({cartCount})</span>
              {cartCount > 0 && (
                <span className="text-[#D4D4D8] tabular-nums">
                  · {formatInr(cartSubtotal)}
                </span>
              )}
            </button>
          </div>

          {/* Search Input + Minimal Brand Filter Strip */}
          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search RTX 5090, Ryzen 9, OLED monitors..."
                className="h-11 w-full rounded-full bg-[#F3F4F6] pl-11 pr-10 text-[13.5px] text-[#0A0A0B] placeholder:text-[#52525B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A0A0B]/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#52525B] hover:text-[#0A0A0B]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedBrand("All")}
                className={`cursor-pointer rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors ${
                  selectedBrand === "All"
                    ? "bg-[#0A0A0B] text-white"
                    : "bg-[#F3F4F6] text-[#3F3F46] hover:text-[#0A0A0B]"
                }`}
              >
                All brands
              </button>
              {PARTNER_BRANDS.map((brand) => {
                const active = selectedBrand === brand.id;
                return (
                  <button
                    key={brand.id}
                    type="button"
                    onClick={() =>
                      setSelectedBrand((prev) =>
                        prev === brand.id ? "All" : brand.id
                      )
                    }
                    className={`cursor-pointer rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors ${
                      active
                        ? "bg-[#0A0A0B] text-white"
                        : "bg-[#F3F4F6] text-[#3F3F46] hover:text-[#0A0A0B]"
                    }`}
                  >
                    {brand.id}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. FILTER SIDEBAR + OPEN STUDIO PRODUCT GRID */}
      <section className="py-10 lg:py-14">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-12">
          {/* Mobile Filter Bar */}
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <p className="text-[13px] font-semibold text-[#52525B]">
              {filteredProducts.length} items
            </p>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#0A0A0B]/15 bg-white px-4 py-2 text-[13px] font-semibold text-[#0A0A0B]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
            </button>
          </div>

          <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
            {/* Clean Recessed Filter Sidebar */}
            <aside className="hidden w-[250px] shrink-0 rounded-2xl bg-[#F5F6F8] p-5 lg:sticky lg:top-24 lg:block">
              <div className="mb-4 flex items-center justify-between border-b border-[#0A0A0B]/10 pb-3">
                <span className="text-[13px] font-bold text-[#0A0A0B]">
                  Filters
                </span>
                <span className="text-[12px] font-medium text-[#52525B] tabular-nums">
                  {filteredProducts.length} items
                </span>
              </div>
              {renderFilterControls()}
            </aside>

            {/* Right Product Grid */}
            <div className="flex-1">
              {filteredProducts.length === 0 ? (
                <div className="rounded-3xl bg-[#F5F6F8] p-14 text-center">
                  <p className="text-[22px] font-bold text-[#0A0A0B]">
                    No matching hardware found
                  </p>
                  <p className="mt-2 text-[15px] text-[#52525B]">
                    Try clearing a brand or increasing your maximum INR budget.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-6 rounded-full bg-[#0A0A0B] px-6 py-2.5 text-[13.5px] font-semibold text-white"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredProducts.map((product) => (
                    <article
                      key={product.id}
                      className="group flex flex-col justify-between"
                    >
                      <div>
                        {/* Seamless Studio Image Stage */}
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#F3F4F6]">
                          <span
                            className={`absolute left-3.5 top-3.5 z-10 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              product.inStock
                                ? "bg-white/95 text-[#047857] shadow-sm"
                                : "bg-white/90 text-[#52525B]"
                            }`}
                          >
                            {product.inStock ? "In stock" : "Restocking"}
                          </span>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={product.image}
                            alt={product.title}
                            loading="lazy"
                            decoding="async"
                            className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
                              product.image.endsWith(".png")
                                ? "object-contain p-5"
                                : "object-cover"
                            }`}
                          />
                        </div>

                        {/* Metadata & Title */}
                        <p className="mt-4 text-[12px] font-medium text-[#52525B]">
                          {product.brand} · {product.category}
                        </p>
                        <h2 className="mt-1 text-[17.5px] font-semibold leading-snug tracking-[-0.015em] text-[#0A0A0B]">
                          {product.title}
                        </h2>
                        <p className="mt-1 line-clamp-1 text-[13.5px] text-[#52525B]">
                          {product.spec}
                        </p>
                      </div>

                      {/* Price & Action Row */}
                      <div className="mt-4 border-t border-[#0A0A0B]/10 pt-3.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[20px] font-bold tracking-[-0.02em] text-[#0A0A0B] tabular-nums">
                            {formatInr(product.priceInr)}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-medium text-[#52525B]">
                            <Truck className="h-3 w-3" />
                            PAN India
                          </span>
                        </div>

                        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            disabled={!product.inStock}
                            onClick={() => addToCart(product)}
                            className={`inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full px-4 text-[13px] font-semibold transition-colors ${
                              product.inStock
                                ? "cursor-pointer bg-[#0A0A0B] text-white hover:bg-[#27272A]"
                                : "cursor-not-allowed bg-[#E4E4E7] text-[#71717A]"
                            }`}
                          >
                            {product.inStock ? "Add to cart" : "Out of stock"}
                          </button>

                          <a
                            href={buildProductWhatsAppUrl(product)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#0A0A0B]/15 bg-white px-4 text-[13px] font-semibold text-[#0A0A0B] transition-colors hover:border-[#0A0A0B]"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0"
                            >
                              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.79 14.08c-.24.68-1.39 1.29-1.93 1.37-.49.07-1.12.1-1.8-.11-.42-.13-.95-.31-1.63-.6-2.86-1.24-4.73-4.12-4.87-4.31-.14-.19-1.16-1.55-1.16-2.95 0-1.4.73-2.09.99-2.37.26-.28.57-.35.76-.35.19 0 .38 0 .55.01.18.01.42-.07.65.49.24.58.82 2 .89 2.15.07.15.12.32.02.51-.1.19-.15.32-.3.49-.14.17-.31.38-.44.51-.14.14-.29.3-.13.58.17.28.74 1.22 1.59 1.98 1.09.97 2.01 1.28 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.27.1 1.7.8 1.99.94.29.15.49.22.56.34.07.12.07.7-.17 1.38z" />
                            </svg>
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-start bg-[#0E0F12]/40 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileFiltersOpen(false)}
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-full max-w-[320px] overflow-y-auto bg-white p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between border-b border-[#0E0F12]/10 pb-3">
                <span className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#0E0F12]">
                  STORE FILTERS
                </span>
                <button
                  type="button"
                  aria-label="Close filters"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="rounded-full p-1 text-[#52525B] hover:text-[#0E0F12]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderFilterControls()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. SLIDE-OUT CART DRAWER */}
      <AnimatePresence>
        {cartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-[#0E0F12]/35 backdrop-blur-sm"
            onClick={() => setCartOpen(false)}
          >
            <motion.aside
              role="dialog"
              aria-label="Store Cart"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col border-l border-[#0E0F12]/10 bg-white shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-[#0E0F12]/10 px-6 py-5">
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.08em] text-[#E60000]">
                    GAMERZWORKSHOP // CART
                  </p>
                  <h2 className="font-display text-[20px] font-extrabold text-[#0E0F12]">
                    YOUR HARDWARE BAG ({cartCount})
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close cart"
                  onClick={() => setCartOpen(false)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#0E0F12]/10 text-[#0E0F12] hover:border-[#0E0F12]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                {orderPlacedId ? (
                  <div className="rounded-2xl border border-[#0E0F12]/10 bg-[#F8F9FA] p-6 text-center">
                    <CheckCircle2 className="mx-auto h-9 w-9 text-[#E60000]" />
                    <h3 className="font-display mt-3 text-[20px] font-extrabold text-[#0E0F12]">
                      ORDER SLOT RESERVED
                    </h3>
                    <p className="mt-1.5 font-mono text-[12px] font-bold text-[#0E0F12]">
                      REF: {orderPlacedId}
                    </p>
                    <p className="mt-2 text-[13px] text-[#52525B]">
                      Confirm dispatch or UPI/card invoice directly with our
                      Gaya workshop on WhatsApp.
                    </p>
                    <a
                      href={buildCartWhatsAppUrl()}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0E0F12] text-[13px] font-semibold text-white"
                    >
                      Send Order on WhatsApp
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ) : cartItems.length === 0 ? (
                  <div className="rounded-2xl border border-[#0E0F12]/10 bg-[#F8F9FA] p-10 text-center">
                    <p className="text-[14px] font-medium text-[#52525B]">
                      Your hardware bag is empty.
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#71717A]">
                      Add any PC, GPU, monitor, or peripheral from the store.
                    </p>
                  </div>
                ) : (
                  cartItems.map(({ product, qty }) => (
                    <div
                      key={product.id}
                      className="flex gap-4 rounded-2xl border border-[#0E0F12]/[0.08] bg-[#F8F9FA] p-4"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.image}
                        alt={product.title}
                        className="h-20 w-20 shrink-0 rounded-xl bg-white object-contain p-2"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono text-[9.5px] font-bold text-[#52525B]">
                              {product.brand}
                            </p>
                            <h3 className="truncate text-[14px] font-bold text-[#0E0F12]">
                              {product.title}
                            </h3>
                          </div>
                          <button
                            type="button"
                            aria-label={`Remove ${product.title}`}
                            onClick={() => removeFromCart(product.id)}
                            className="cursor-pointer text-[#71717A] hover:text-[#E60000]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center gap-2 rounded-full border border-[#0E0F12]/15 bg-white px-2 py-1">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateCartQty(product.id, -1)}
                              className="cursor-pointer p-0.5 text-[#0E0F12]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-[16px] text-center font-mono text-[12px] font-bold">
                              {qty}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => updateCartQty(product.id, 1)}
                              className="cursor-pointer p-0.5 text-[#0E0F12]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="font-display text-[15px] font-extrabold text-[#0E0F12]">
                            {formatInr(product.priceInr * qty)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {/* PAN India Pincode Checker */}
                <div className="rounded-2xl border border-[#0E0F12]/10 bg-white p-4">
                  <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
                    PAN INDIA PINCODE CHECKER
                  </p>
                  <form onSubmit={handleCheckPincode} className="mt-2.5 flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => {
                        setPincode(e.target.value);
                        if (checkoutErrors.pincode) {
                          setCheckoutErrors((prev) => ({ ...prev, pincode: undefined }));
                        }
                      }}
                      placeholder="e.g. 823001 or 110001"
                      className={`h-10 flex-1 rounded-xl border bg-[#F8F9FA] px-3 font-mono text-[12px] text-[#0E0F12] focus:outline-none ${
                        checkoutErrors.pincode
                          ? "border-[#E60000]"
                          : "border-[#0E0F12]/15 focus:border-[#0E0F12]"
                      }`}
                    />
                    <button
                      type="submit"
                      className="h-10 cursor-pointer rounded-xl bg-[#0E0F12] px-4 text-[12px] font-semibold text-white"
                    >
                      Check
                    </button>
                  </form>
                  {pincodeResult && (
                    <p
                      className={`mt-2 font-mono text-[11px] ${
                        pincodeResult.valid ? "text-[#0E0F12]" : "text-[#E60000]"
                      }`}
                    >
                      {pincodeResult.message}
                    </p>
                  )}
                  {checkoutErrors.pincode && !pincodeResult && (
                    <p className="mt-2 font-mono text-[11px] text-[#E60000]">
                      {checkoutErrors.pincode}
                    </p>
                  )}
                </div>

                {/* Customer Contact Details for Checkout */}
                {!orderPlacedId && cartItems.length > 0 && (
                  <div className="space-y-2.5 rounded-2xl border border-[#0E0F12]/10 bg-white p-4">
                    <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
                      CONTACT DETAILS
                    </p>
                    <div>
                      <input
                        type="text"
                        value={checkoutName}
                        onChange={(e) => {
                          setCheckoutName(e.target.value);
                          if (checkoutErrors.customerName) {
                            setCheckoutErrors((prev) => ({
                              ...prev,
                              customerName: undefined,
                            }));
                          }
                        }}
                        placeholder="Full Name"
                        className={`h-10 w-full rounded-xl border bg-[#F8F9FA] px-3 text-[12.5px] text-[#0E0F12] focus:outline-none ${
                          checkoutErrors.customerName
                            ? "border-[#E60000]"
                            : "border-[#0E0F12]/15 focus:border-[#0E0F12]"
                        }`}
                      />
                      {checkoutErrors.customerName && (
                        <p className="mt-1 font-mono text-[10.5px] text-[#E60000]">
                          {checkoutErrors.customerName}
                        </p>
                      )}
                    </div>
                    <div>
                      <input
                        type="tel"
                        value={checkoutPhone}
                        onChange={(e) => {
                          setCheckoutPhone(e.target.value);
                          if (checkoutErrors.customerPhone) {
                            setCheckoutErrors((prev) => ({
                              ...prev,
                              customerPhone: undefined,
                            }));
                          }
                        }}
                        placeholder="10-digit Mobile (+91 ...)"
                        className={`h-10 w-full rounded-xl border bg-[#F8F9FA] px-3 text-[12.5px] text-[#0E0F12] focus:outline-none ${
                          checkoutErrors.customerPhone
                            ? "border-[#E60000]"
                            : "border-[#0E0F12]/15 focus:border-[#0E0F12]"
                        }`}
                      />
                      {checkoutErrors.customerPhone && (
                        <p className="mt-1 font-mono text-[10.5px] text-[#E60000]">
                          {checkoutErrors.customerPhone}
                        </p>
                      )}
                    </div>
                    {checkoutErrors.general && (
                      <p className="font-mono text-[10.5px] text-[#E60000]">
                        {checkoutErrors.general}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Drawer Footer */}
              <div className="border-t border-[#0E0F12]/10 bg-[#F8F9FA] px-6 py-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-[#52525B]">
                    SUBTOTAL (INCL. GST)
                  </span>
                  <span className="font-display text-[22px] font-extrabold text-[#0E0F12]">
                    {formatInr(cartSubtotal)}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10px] text-[#52525B]">
                  Insured PAN India Instapak foam freight included.
                </p>

                <button
                  type="button"
                  disabled={cartItems.length === 0 || isCheckingOut}
                  onClick={handleCheckout}
                  className={`mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-[13px] font-semibold transition-all ${
                    cartItems.length > 0 && !isCheckingOut
                      ? "cursor-pointer bg-[#0E0F12] text-white hover:bg-[#1C1D22]"
                      : "cursor-not-allowed bg-[#E4E4E7] text-[#A1A1AA]"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                  {isCheckingOut
                    ? "Reserving Order..."
                    : "Checkout & Reserve Order →"}
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. MATTE-BLACK ARCHITECTURAL FOOTER */}
      <footer className="bg-[#0A0A0B] py-16 text-white">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-12 px-6 md:px-10 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-white/15 pb-10 lg:flex-row lg:items-center">
            <h2 className="text-[clamp(1.8rem,3vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
              Need a custom build spec?
            </h2>
            <Link
              href="/configurator"
              className="inline-flex h-12 items-center justify-center rounded-full bg-white px-7 text-[14px] font-semibold text-[#0A0A0B] transition-transform hover:scale-[1.02]"
            >
              Open configurator
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
            <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/gw-logo.png"
                  alt="GW"
                  className="h-7 w-7 object-contain"
                />
                <span className="text-[16px] font-bold tracking-[0.04em] text-white">
                  {WORKSHOP_INFO.name}
                </span>
              </div>
              <p className="max-w-[260px] text-[14px] leading-[1.6] text-[#D4D4D8]">
                Hand-built custom PCs and hardware studio engineered in Gaya,
                Bihar.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="text-[13px] font-semibold text-white">Systems</h3>
              <Link
                href="/prebuilds"
                className="text-[14px] text-[#E4E4E7] hover:text-white"
              >
                Prebuilds
              </Link>
              <Link
                href="/store"
                className="text-[14px] text-[#E4E4E7] hover:text-white"
              >
                Hardware Store
              </Link>
              <Link
                href="/configurator"
                className="text-[14px] text-[#E4E4E7] hover:text-white"
              >
                Custom Configurator
              </Link>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="text-[13px] font-semibold text-white">Workshop</h3>
              <Link
                href="/process"
                className="text-[14px] text-[#E4E4E7] hover:text-white"
              >
                24h Stress Testing
              </Link>
              <Link
                href="/gallery"
                className="text-[14px] text-[#E4E4E7] hover:text-white"
              >
                Gallery
              </Link>
              <Link
                href="/support"
                className="text-[14px] text-[#E4E4E7] hover:text-white"
              >
                Support &amp; Warranty
              </Link>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="text-[13px] font-semibold text-white">
                Visit &amp; Contact
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#E4E4E7]">
                {WORKSHOP_INFO.address}
              </p>
              <a
                href={WORKSHOP_INFO.phoneHref}
                className="font-mono text-[14px] font-semibold text-white hover:text-[#DC1F3B]"
              >
                {WORKSHOP_INFO.phoneDisplay}
              </a>
              <p className="text-[13px] text-[#D4D4D8]">
                {WORKSHOP_INFO.hours}
              </p>
            </div>
          </div>

          <div className="border-t border-white/15 pt-6">
            <p className="text-[13px] text-[#D4D4D8]">
              © 2026 {WORKSHOP_INFO.name}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
