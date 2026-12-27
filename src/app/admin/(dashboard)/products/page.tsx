"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  IndianRupee,
  LayoutGrid,
  LayoutList,
  Minus,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  PARTNER_BRANDS,
  STORE_CATEGORIES,
  formatInr,
  type PartnerBrand,
  type StoreCategory,
} from "@/lib/storeCatalog";
import { adminProductSchema } from "@/lib/validation";
import { StudioSelect } from "@/components/admin/StudioSelect";

interface AdminProduct {
  id: string;
  title: string;
  brand: PartnerBrand;
  category: Exclude<StoreCategory, "All">;
  spec: string;
  description: string;
  priceInr: number;
  stockCount: number;
  inStock: boolean;
  isActive: boolean;
  imageUrl: string;
  badge: string | null;
}

type StockFilter = "All" | "In Stock" | "Out of Stock";
type ViewMode = "table" | "grid";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [dbConnected, setDbConnected] = useState(true);
  const [demoPillDismissed, setDemoPillDismissed] = useState(false);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<StoreCategory>("All");
  const [stockFilter, setStockFilter] = useState<StockFilter>("All");
  const [viewMode, setViewMode] = useState<ViewMode>("table");

  // Inline edits keyed by product id
  const [inlineEdits, setInlineEdits] = useState<
    Record<string, { priceInr: number; stockCount: number }>
  >({});
  const [savingAll, setSavingAll] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(
    null
  );
  const [formTitle, setFormTitle] = useState("");
  const [formBrand, setFormBrand] = useState<PartnerBrand>("NVIDIA");
  const [formCategory, setFormCategory] =
    useState<Exclude<StoreCategory, "All">>("Graphics Card");
  const [formSpec, setFormSpec] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formStock, setFormStock] = useState("5");
  const [formActive, setFormActive] = useState(true);
  const [formImage, setFormImage] = useState("/images/gpu-light.jpg");
  const [formError, setFormError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Delete Confirmation
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/products");
      if (res.ok) {
        const data = await res.json();
        setDbConnected(Boolean(data.dbConnected));
        setProducts(data.products ?? []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
    if (new URLSearchParams(window.location.search).get("new") === "1") {
      openAddModal();
    }
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const stats = useMemo(() => {
    const total = products.length;
    const inStock = products.filter((p) => p.stockCount > 0).length;
    const lowOrOut = products.filter((p) => p.stockCount <= 2).length;
    const avgPrice =
      total > 0
        ? Math.round(
            products.reduce((acc, p) => acc + p.priceInr, 0) / total
          )
        : 0;
    return { total, inStock, lowOrOut, avgPrice };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== "All" && p.category !== catFilter) return false;
      if (stockFilter === "In Stock" && p.stockCount <= 0) return false;
      if (stockFilter === "Out of Stock" && p.stockCount > 0) return false;
      if (q) {
        const hay = `${p.title} ${p.brand} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, catFilter, stockFilter]);

  const getInlineValues = (p: AdminProduct) =>
    inlineEdits[p.id] ?? { priceInr: p.priceInr, stockCount: p.stockCount };

  const setInlineValue = (
    p: AdminProduct,
    patch: Partial<{ priceInr: number; stockCount: number }>
  ) => {
    const curr = getInlineValues(p);
    const next = {
      priceInr: patch.priceInr ?? curr.priceInr,
      stockCount: Math.max(0, patch.stockCount ?? curr.stockCount),
    };
    setInlineEdits((prev) => {
      if (next.priceInr === p.priceInr && next.stockCount === p.stockCount) {
        const copy = { ...prev };
        delete copy[p.id];
        return copy;
      }
      return { ...prev, [p.id]: next };
    });
  };

  const dirtyEntries = Object.entries(inlineEdits);

  const handleSaveAllChanges = async () => {
    if (dirtyEntries.length === 0) return;
    setSavingAll(true);
    try {
      const results = await Promise.all(
        dirtyEntries.map(async ([id, vals]) => {
          const res = await fetch(`/api/admin/products/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              priceInr: Number(vals.priceInr),
              stockCount: Number(vals.stockCount),
            }),
          });
          const data = await res.json();
          return { ok: res.ok, id, data };
        })
      );

      const failed = results.find((r) => !r.ok);
      if (failed) {
        showToast(
          failed.data?.error || "Connect PostgreSQL in .env.local to save."
        );
        return;
      }

      setProducts((prev) =>
        prev.map((item) => {
          const updated = results.find((r) => r.id === item.id);
          return updated ? updated.data.product : item;
        })
      );
      setInlineEdits({});
      showToast(`Saved ${results.length} product update(s).`);
    } finally {
      setSavingAll(false);
    }
  };

  const handleToggleStock = async (p: AdminProduct) => {
    const nextStock = p.stockCount > 0 ? 0 : 5;
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stockCount: nextStock }),
    });
    const data = await res.json();
    if (res.ok) {
      setProducts((prev) =>
        prev.map((item) => (item.id === p.id ? data.product : item))
      );
      showToast(
        `${p.title} marked ${nextStock > 0 ? "In Stock" : "Out of Stock"}`
      );
    } else {
      showToast(data.error || "Database connection required to save.");
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormTitle("");
    setFormBrand("NVIDIA");
    setFormCategory("Graphics Card");
    setFormSpec("");
    setFormDesc("");
    setFormPrice("");
    setFormStock("5");
    setFormActive(true);
    setFormImage("/images/gpu-light.jpg");
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (p: AdminProduct) => {
    setEditingProduct(p);
    setFormTitle(p.title);
    setFormBrand(p.brand);
    setFormCategory(p.category);
    setFormSpec(p.spec);
    setFormDesc(p.description || "");
    setFormPrice(String(p.priceInr));
    setFormStock(String(p.stockCount));
    setFormActive(p.isActive);
    setFormImage(p.imageUrl);
    setFormError(null);
    setModalOpen(true);
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    setFormError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Image upload failed.");
        return;
      }
      setFormImage(data.url);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const payload = {
      title: formTitle,
      brand: formBrand,
      category: formCategory,
      spec: formSpec,
      description: formDesc,
      priceInr: Number(formPrice),
      stockCount: Number(formStock),
      isActive: formActive,
      imageUrl: formImage,
    };

    const parsed = adminProductSchema.safeParse(payload);
    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? "Please check all fields."
      );
      return;
    }

    setSubmitting(true);
    try {
      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products";
      const method = editingProduct ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Failed to save product.");
        return;
      }

      if (editingProduct) {
        setProducts((prev) =>
          prev.map((item) =>
            item.id === editingProduct.id ? data.product : item
          )
        );
        showToast("Product updated.");
      } else {
        setProducts((prev) => [data.product, ...prev]);
        showToast("Product added to store.");
      }
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/products/${deleteTarget.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      showToast(`Deleted ${deleteTarget.title}`);
    } else {
      const data = await res.json();
      showToast(data.error || "Failed to delete product.");
    }
    setDeleteTarget(null);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-20">
      {/* Header + Compact Status Pill + Add Button */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3.5">
          <div>
            <p className="font-mono text-[10.5px] font-bold tracking-[0.08em] text-[#E60000]">
              INVENTORY // STORE CATALOG
            </p>
            <h1 className="font-display mt-0.5 text-[28px] font-extrabold tracking-tight text-[#0E0F12]">
              PRODUCTS MANAGER
            </h1>
          </div>

          {/* Compact Dismissible DB Status Pill */}
          {!loading && !dbConnected && !demoPillDismissed && (
            <div
              title="Showing static fallback catalog. Configure DATABASE_URL in .env.local and run npm run db:seed for live PostgreSQL persistence."
              className="inline-flex items-center gap-2 rounded-full border border-[#0E0F12]/10 bg-white px-3 py-1.5 font-mono text-[10.5px] font-semibold text-[#52525B] shadow-xs"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
              <span>Demo Mode — Connect Postgres</span>
              <button
                type="button"
                aria-label="Dismiss demo badge"
                onClick={() => setDemoPillDismissed(true)}
                className="cursor-pointer rounded-full p-0.5 text-[#71717A] hover:text-[#0E0F12]"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#0E0F12] px-5 text-[12.5px] font-semibold text-white shadow-sm transition-transform hover:scale-[1.02]"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Compact 4-Card KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="flex items-center justify-between rounded-2xl border border-[#0E0F12]/[0.07] bg-white px-5 py-4">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
              TOTAL PRODUCTS
            </p>
            <p className="font-mono mt-1.5 text-[24px] font-bold leading-none text-[#0E0F12]">
              {stats.total}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F5F7] text-[#0E0F12]">
            <Package className="h-4 w-4" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#0E0F12]/[0.07] bg-white px-5 py-4">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
              IN STOCK
            </p>
            <p className="font-mono mt-1.5 text-[24px] font-bold leading-none text-[#0E0F12]">
              {stats.inStock}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-4 w-4" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#0E0F12]/[0.07] bg-white px-5 py-4">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
              LOW / OUT OF STOCK
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <p className="font-mono text-[24px] font-bold leading-none text-[#0E0F12]">
                {stats.lowOrOut}
              </p>
              {stats.lowOrOut > 0 && (
                <span className="rounded-full bg-[#E60000]/10 px-2 py-0.5 font-mono text-[9.5px] font-bold text-[#E60000]">
                  ALERT
                </span>
              )}
            </div>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E60000]/10 text-[#E60000]">
            <AlertTriangle className="h-4 w-4" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#0E0F12]/[0.07] bg-white px-5 py-4">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
              AVG CATALOG PRICE
            </p>
            <p className="font-mono mt-1.5 text-[22px] font-bold leading-none text-[#0E0F12]">
              {formatInr(stats.avgPrice)}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F5F7] text-[#0E0F12]">
            <IndianRupee className="h-4 w-4" />
          </span>
        </div>
      </div>

      {/* Cohesive Control Bar: Category Pills + Search + Segmented Stock + View Toggle */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#0E0F12]/[0.07] bg-white p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Interactive Category Pill Tabs */}
          <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#F5F5F7] p-1">
            {STORE_CATEGORIES.map((cat) => {
              const active = catFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`relative cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                    active
                      ? "text-white"
                      : "text-[#52525B] hover:text-[#0E0F12]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="adminProdCat"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-full bg-[#0E0F12]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>

          {/* Search + Segmented Stock + View Switcher */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-56 sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#52525B]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or brand..."
                className="h-9 w-full rounded-full border border-[#0E0F12]/10 bg-[#F8F9FA] pl-8.5 pr-3 text-[12.5px] focus:border-[#0E0F12] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center rounded-full bg-[#F5F5F7] p-1">
              {(["All", "In Stock", "Out of Stock"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStockFilter(st)}
                  className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[10.5px] font-semibold transition-colors ${
                    stockFilter === st
                      ? "bg-white text-[#0E0F12] shadow-xs"
                      : "text-[#52525B] hover:text-[#0E0F12]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="flex items-center rounded-full bg-[#F5F5F7] p-1">
              <button
                type="button"
                aria-label="Table view"
                onClick={() => setViewMode("table")}
                className={`cursor-pointer rounded-full p-1.5 transition-colors ${
                  viewMode === "table"
                    ? "bg-white text-[#0E0F12] shadow-xs"
                    : "text-[#52525B]"
                }`}
              >
                <LayoutList className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode("grid")}
                className={`cursor-pointer rounded-full p-1.5 transition-colors ${
                  viewMode === "grid"
                    ? "bg-white text-[#0E0F12] shadow-xs"
                    : "text-[#52525B]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table View or Grid View */}
      {viewMode === "table" ? (
        <div className="overflow-x-auto rounded-2xl border border-[#0E0F12]/[0.07] bg-white">
          <table className="w-full min-w-[820px] text-left">
            <thead className="border-b border-[#0E0F12]/[0.08] bg-[#F8F9FA] font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
              <tr>
                <th className="px-5 py-3">PRODUCT</th>
                <th className="px-4 py-3">CATEGORY</th>
                <th className="px-4 py-3 text-right">PRICE (₹)</th>
                <th className="px-4 py-3 text-center">STOCK</th>
                <th className="px-4 py-3">STATUS</th>
                <th className="px-5 py-3 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0E0F12]/[0.05] text-[13px]">
              {filteredProducts.map((p) => {
                const inline = getInlineValues(p);
                const isDirty = Boolean(inlineEdits[p.id]);
                return (
                  <tr
                    key={p.id}
                    className={`transition-colors hover:bg-[#F8F9FA] ${
                      isDirty ? "bg-[#F8F9FA]/80" : ""
                    }`}
                  >
                    <td className="px-5 py-2.5">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.imageUrl}
                          alt={p.title}
                          className="h-11 w-11 shrink-0 rounded-xl border border-[#0E0F12]/10 bg-neutral-50 object-contain p-1"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#0E0F12]">
                            {p.title}
                          </p>
                          <p className="font-mono text-[10.5px] text-[#52525B]">
                            {p.brand}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-2.5 font-mono text-[11px] text-[#52525B]">
                      {p.category}
                    </td>

                    {/* Borderless-until-hover inline Price cell */}
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex items-center rounded-lg border border-transparent px-2 py-1 transition-colors hover:border-[#0E0F12]/15 focus-within:border-[#0E0F12] focus-within:bg-white">
                        <span className="font-mono text-[12px] text-[#71717A]">
                          ₹
                        </span>
                        <input
                          type="number"
                          min={1}
                          value={inline.priceInr}
                          onChange={(e) =>
                            setInlineValue(p, {
                              priceInr: Number(e.target.value),
                            })
                          }
                          className="w-24 bg-transparent text-right font-mono text-[12.5px] font-bold text-[#0E0F12] focus:outline-none"
                        />
                      </div>
                    </td>

                    {/* Stock - / + Stepper */}
                    <td className="px-4 py-2.5">
                      <div className="mx-auto flex w-fit items-center gap-1 rounded-full border border-[#0E0F12]/10 bg-[#F8F9FA] px-1.5 py-0.5">
                        <button
                          type="button"
                          aria-label="Decrease stock"
                          onClick={() =>
                            setInlineValue(p, {
                              stockCount: inline.stockCount - 1,
                            })
                          }
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#52525B] hover:bg-white hover:text-[#0E0F12]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          value={inline.stockCount}
                          onChange={(e) =>
                            setInlineValue(p, {
                              stockCount: Number(e.target.value),
                            })
                          }
                          className="w-10 bg-transparent text-center font-mono text-[12px] font-bold text-[#0E0F12] focus:outline-none"
                        />
                        <button
                          type="button"
                          aria-label="Increase stock"
                          onClick={() =>
                            setInlineValue(p, {
                              stockCount: inline.stockCount + 1,
                            })
                          }
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#52525B] hover:bg-white hover:text-[#0E0F12]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </td>

                    {/* Color-coded Stock Pill */}
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => handleToggleStock(p)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10.5px] font-bold transition-colors ${
                          p.stockCount > 0
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-[#E60000]/10 text-[#E60000] hover:bg-[#E60000]/15"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            p.stockCount > 0 ? "bg-emerald-500" : "bg-[#E60000]"
                          }`}
                        />
                        {p.stockCount > 0 ? "In Stock" : "Out of Stock"}
                      </button>
                    </td>

                    <td className="px-5 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Edit ${p.title}`}
                          onClick={() => openEditModal(p)}
                          className="cursor-pointer rounded-lg border border-transparent p-2 text-[#52525B] transition-colors hover:border-[#0E0F12]/15 hover:bg-white hover:text-[#0E0F12]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${p.title}`}
                          onClick={() => setDeleteTarget(p)}
                          className="cursor-pointer rounded-lg border border-transparent p-2 text-[#52525B] transition-colors hover:border-[#E60000]/25 hover:bg-white hover:text-[#E60000]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Grid Card View */
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((p) => {
            const inline = getInlineValues(p);
            return (
              <article
                key={p.id}
                className="flex flex-col justify-between rounded-2xl border border-[#0E0F12]/[0.07] bg-white p-5 transition-shadow hover:shadow-[0_12px_30px_rgba(14,15,18,0.06)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#F5F5F7] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0E0F12]">
                      {p.brand}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleStock(p)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                        p.stockCount > 0
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-[#E60000]/10 text-[#E60000]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          p.stockCount > 0 ? "bg-emerald-500" : "bg-[#E60000]"
                        }`}
                      />
                      {p.stockCount > 0 ? "In Stock" : "Out of Stock"}
                    </button>
                  </div>

                  <div className="my-4 flex h-36 items-center justify-center rounded-xl bg-neutral-50 p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  <h3 className="font-display text-[16px] font-bold text-[#0E0F12]">
                    {p.title}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-[#52525B]">
                    {p.category}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#0E0F12]/[0.06] pt-3.5">
                  <span className="font-mono text-[16px] font-bold text-[#0E0F12]">
                    {formatInr(inline.priceInr)}
                  </span>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 rounded-full border border-[#0E0F12]/10 bg-[#F8F9FA] px-1.5 py-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          setInlineValue(p, {
                            stockCount: inline.stockCount - 1,
                          })
                        }
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full hover:bg-white"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-[20px] text-center font-mono text-[11.5px] font-bold">
                        {inline.stockCount}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setInlineValue(p, {
                            stockCount: inline.stockCount + 1,
                          })
                        }
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full hover:bg-white"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      aria-label={`Edit ${p.title}`}
                      onClick={() => openEditModal(p)}
                      className="cursor-pointer rounded-lg border border-[#0E0F12]/10 p-1.5 text-[#52525B] hover:text-[#0E0F12]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${p.title}`}
                      onClick={() => setDeleteTarget(p)}
                      className="cursor-pointer rounded-lg border border-[#0E0F12]/10 p-1.5 text-[#52525B] hover:text-[#E60000]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Floating Unsaved-Changes Bar */}
      <AnimatePresence>
        {dirtyEntries.length > 0 && (
          <motion.div
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-4 rounded-full bg-[#0E0F12] py-2.5 pl-5 pr-2.5 text-white shadow-2xl"
          >
            <span className="flex items-center gap-2 font-mono text-[12px] font-semibold">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#E60000]" />
              {dirtyEntries.length} unsaved change
              {dirtyEntries.length > 1 ? "s" : ""}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setInlineEdits({})}
                className="cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#A1A1AA] hover:text-white"
              >
                Discard
              </button>
              <button
                type="button"
                disabled={savingAll}
                onClick={handleSaveAllChanges}
                className="cursor-pointer rounded-full bg-white px-4 py-1.5 font-mono text-[11px] font-bold text-[#0E0F12] transition-transform hover:scale-[1.02]"
              >
                {savingAll ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-[#0E0F12] px-5 py-3 font-mono text-[12px] font-semibold text-white shadow-xl">
          <Check className="h-4 w-4 text-[#E60000]" />
          {toast}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0F12]/45 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[24px] bg-white p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#0E0F12]/10 pb-4">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.08em] text-[#E60000]">
                  {editingProduct ? "EDIT PRODUCT" : "NEW PRODUCT"}
                </p>
                <h2 className="font-display text-[22px] font-extrabold text-[#0E0F12]">
                  {editingProduct ? editingProduct.title : "ADD STORE PRODUCT"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 text-[#52525B] hover:text-[#0E0F12]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    PRODUCT NAME
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. ASUS ROG Astral RTX 5080 OC"
                    className="h-10 w-full rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-3.5 text-[13px] focus:border-[#0E0F12] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    BRAND
                  </label>
                  <StudioSelect
                    ariaLabel="Brand"
                    value={formBrand}
                    onChange={(val) => setFormBrand(val as PartnerBrand)}
                    options={PARTNER_BRANDS.map((b) => ({
                      value: b.id,
                      label: b.id,
                    }))}
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    CATEGORY
                  </label>
                  <StudioSelect
                    ariaLabel="Category"
                    value={formCategory}
                    onChange={(val) =>
                      setFormCategory(val as Exclude<StoreCategory, "All">)
                    }
                    options={STORE_CATEGORIES.filter((c) => c !== "All").map(
                      (c) => ({
                        value: c,
                        label: c,
                      })
                    )}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    1-LINE KEY SPEC
                  </label>
                  <input
                    type="text"
                    required
                    value={formSpec}
                    onChange={(e) => setFormSpec(e.target.value)}
                    placeholder="16GB GDDR7 · Quad-Fan Vapor Chamber · 2.7 GHz"
                    className="h-10 w-full rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-3.5 text-[13px] focus:border-[#0E0F12] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    FULL DESCRIPTION (OPTIONAL)
                  </label>
                  <textarea
                    rows={2}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="w-full rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] p-3 text-[13px] focus:border-[#0E0F12] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    PRICE (₹ INR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="124900"
                    className="h-10 w-full rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-3.5 font-mono text-[13px] focus:border-[#0E0F12] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    STOCK QUANTITY
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-3.5 font-mono text-[13px] focus:border-[#0E0F12] focus:outline-none"
                  />
                </div>
              </div>

              {/* Drag-and-Drop Image Upload + URL Fallback */}
              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-bold text-[#52525B]">
                  PRODUCT IMAGE
                </label>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const f = e.dataTransfer.files?.[0];
                    if (f) handleFileUpload(f);
                  }}
                  className="flex items-center gap-4 rounded-2xl border border-dashed border-[#0E0F12]/25 bg-[#F8F9FA] p-4"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={formImage || "/images/gpu-light.jpg"}
                    alt="Preview"
                    className="h-16 w-16 shrink-0 rounded-xl bg-white object-contain p-1"
                  />
                  <div className="flex-1">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0E0F12] px-4 py-2 text-[12px] font-semibold text-white">
                      <Upload className="h-3.5 w-3.5" />
                      {uploading ? "Uploading..." : "Upload Image"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleFileUpload(f);
                        }}
                      />
                    </label>
                    <p className="mt-1.5 font-mono text-[10px] text-[#52525B]">
                      Or drag &amp; drop JPG/PNG/WebP (saved to
                      public/uploads/products/)
                    </p>
                  </div>
                </div>
                <input
                  type="text"
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                  placeholder="Or paste image path / URL"
                  className="mt-2 h-9 w-full rounded-xl border border-[#0E0F12]/12 bg-[#F8F9FA] px-3 font-mono text-[11.5px] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-[13px] font-medium">
                <input
                  type="checkbox"
                  checked={formActive}
                  onChange={(e) => setFormActive(e.target.checked)}
                  className="h-4 w-4 accent-[#0E0F12]"
                />
                Active &amp; Visible on /store
              </label>

              {formError && (
                <p className="rounded-xl bg-[#E60000]/10 px-3.5 py-2 font-mono text-[11px] font-semibold text-[#E60000]">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-[#0E0F12]/10 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-full border border-[#0E0F12]/15 px-5 py-2.5 text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="cursor-pointer rounded-full bg-[#0E0F12] px-6 py-2.5 text-[13px] font-semibold text-white"
                >
                  {submitting
                    ? "Saving..."
                    : editingProduct
                      ? "Save Changes"
                      : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0F12]/45 p-4 backdrop-blur-sm"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <p className="font-mono text-[10px] font-bold text-[#E60000]">
              CONFIRM DELETE
            </p>
            <h3 className="font-display mt-1 text-[20px] font-extrabold text-[#0E0F12]">
              Delete {deleteTarget.title}?
            </h3>
            <p className="mt-2 text-[13px] text-[#52525B]">
              This permanently removes the product ({formatInr(deleteTarget.priceInr)})
              from PostgreSQL and /store.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-full border border-[#0E0F12]/15 px-5 py-2 text-[12.5px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="cursor-pointer rounded-full bg-[#E60000] px-5 py-2 text-[12.5px] font-semibold text-white"
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
