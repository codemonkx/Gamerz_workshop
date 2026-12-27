"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { X, Trash2, Plus, Minus, CheckCircle2, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function GlobalOverlays() {
  const router = useRouter();
  const {
    cart,
    isCartOpen,
    setCartOpen,
    removeFromCart,
    updateQty,
    cartSubtotal,
    isConsultOpen,
    setConsultOpen,
  } = useStore();

  const [consultDone, setConsultDone] = useState(false);
  const [consultUseCase, setConsultUseCase] = useState("4K Gaming");
  const [consultEmail, setConsultEmail] = useState("");
  const [checkoutDone, setCheckoutDone] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCartOpen(false);
        setConsultOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setCartOpen, setConsultOpen]);

  return (
    <>
      {/* Frosted Glass Cart Drawer */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#0F2229]/25 backdrop-blur-sm"
          onClick={() => setCartOpen(false)}
        >
          <div
            role="dialog"
            aria-label="Your Bag"
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-[#0F2229]/10 bg-[#F2F7F8]/95 backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#0F2229]/[0.08] px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-[#0F2229]">Your Bag</h2>
                <p className="text-xs text-[#4A656E]">
                  Insured foam freight included
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0E0F12]/10 bg-white/80 text-[#0E0F12] hover:border-[#0E0F12]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-6">
              {checkoutDone ? (
                <div className="glass-card p-8 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#E60000]" />
                  <h3 className="mt-4 text-xl font-semibold text-[#0F2229]">
                    Build Slot Reserved
                  </h3>
                  <p className="mt-2 text-sm text-[#4A656E]">
                    Order ID:{" "}
                    <span className="font-mono font-medium text-[#0F2229]">
                      GW-2026-8841
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutDone(false);
                      setCartOpen(false);
                      router.push("/support");
                    }}
                    className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#0E0F12] px-6 text-sm font-medium text-white hover:bg-[#0E0F12]/90"
                  >
                    Track Build <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="glass-card p-10 text-center">
                  <p className="text-sm text-[#4A656E]">Your bag is empty.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      router.push("/configurator");
                    }}
                    className="mt-5 inline-flex h-10 items-center rounded-full bg-[#0E0F12] px-5 text-sm font-medium text-white"
                  >
                    Open Configurator
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 rounded-2xl border border-[#0F2229]/[0.08] bg-white/75 p-4 backdrop-blur-xl"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-20 w-20 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate text-sm font-semibold text-[#0F2229]">
                          {item.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="text-[#4A656E] hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-[#4A656E]">
                        {item.subtitle}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2.5 rounded-full border border-[#0F2229]/10 bg-white px-2.5 py-1">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            aria-label="Decrease quantity"
                            className="text-[#4A656E] hover:text-[#0F2229]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="font-mono text-xs text-[#0F2229]">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            aria-label="Increase quantity"
                            className="text-[#4A656E] hover:text-[#0F2229]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-medium text-[#0F2229]">
                          ${(item.price * item.qty).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && !checkoutDone && (
              <div className="border-t border-[#0F2229]/[0.08] bg-white/75 px-6 py-6 backdrop-blur-xl">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-[#4A656E]">Total</span>
                  <span className="font-mono text-xl font-semibold text-[#0F2229]">
                    ${cartSubtotal.toLocaleString()}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#4A656E]">
                  Estimated delivery: 5–7 business days
                </p>
                <button
                  type="button"
                  onClick={() => setCheckoutDone(true)}
                  className="mt-4 h-12 w-full rounded-full bg-[#0E0F12] text-sm font-medium text-white transition hover:bg-[#0E0F12]/90"
                >
                  Reserve Build Slot
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Consultation Glass Modal */}
      {isConsultOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2229]/25 p-4 backdrop-blur-sm"
          onClick={() => setConsultOpen(false)}
        >
          <div
            role="dialog"
            aria-label="Book a 15-Minute Consultation"
            onClick={(e) => e.stopPropagation()}
            className="glass-card w-full max-w-md bg-white/90 p-8"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold text-[#0F2229]">
                  15-Min Builder Call
                </h2>
                <p className="mt-1 text-sm text-[#4A656E]">
                  Talk directly with our engineering team.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConsultOpen(false)}
                aria-label="Close consultation modal"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0F2229]/10 text-[#4A656E] hover:text-[#0F2229]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {consultDone ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-9 w-9 text-[#E60000]" />
                <h3 className="mt-3 text-lg font-semibold text-[#0F2229]">
                  Consultation Scheduled
                </h3>
                <p className="mt-2 text-sm text-[#4A656E]">
                  Invite for <strong>{consultUseCase}</strong> sent to{" "}
                  {consultEmail || "your inbox"}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setConsultDone(false);
                    setConsultOpen(false);
                  }}
                  className="mt-6 h-10 rounded-full bg-[#0E0F12] px-6 text-sm font-medium text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setConsultDone(true);
                }}
                className="mt-6 space-y-4"
              >
                <div>
                  <label className="block text-xs font-medium text-[#4A656E]">
                    Workload
                  </label>
                  <select
                    value={consultUseCase}
                    onChange={(e) => setConsultUseCase(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-[#0E0F12]/10 bg-white/90 px-4 py-2.5 text-sm text-[#0E0F12] focus:border-[#0E0F12] focus:outline-none"
                  >
                    <option>4K Gaming</option>
                    <option>Video & 3D Studio</option>
                    <option>AI & ML Workstation</option>
                    <option>Silent Compact</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A656E]">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={consultEmail}
                    onChange={(e) => setConsultEmail(e.target.value)}
                    placeholder="you@studio.com"
                    className="mt-1.5 w-full rounded-2xl border border-[#0E0F12]/10 bg-white/90 px-4 py-2.5 text-sm text-[#0E0F12] placeholder-[#52525B]/60 focus:border-[#0E0F12] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-2 h-11 w-full rounded-full bg-[#0E0F12] text-sm font-medium text-white transition hover:bg-[#0E0F12]/90"
                >
                  Confirm Call
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
