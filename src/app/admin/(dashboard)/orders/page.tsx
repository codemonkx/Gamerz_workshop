"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Phone, X } from "lucide-react";
import { formatInr } from "@/lib/storeCatalog";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

interface OrderItem {
  productId: string;
  title: string;
  qty: number;
  priceInr: number;
}

interface AdminOrder {
  id: string;
  orderRef: string;
  items: OrderItem[];
  pincode: string;
  totalInr: number;
  customerName: string;
  customerPhone: string;
  paymentStatus: string;
  orderStatus: OrderStatus;
  createdAt: string;
}

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [dbConnected, setDbConnected] = useState(true);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetch("/api/admin/orders")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setDbConnected(Boolean(data.dbConnected));
          setOrders(data.orders ?? []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const updateOrderStatus = async (orderId: string, orderStatus: OrderStatus) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? data.order : o))
        );
        setSelectedOrder(data.order);
      }
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
          STORE FULFILLMENT // PAN INDIA
        </p>
        <h1 className="font-display mt-1 text-[28px] font-extrabold tracking-tight text-[#0E0F12]">
          STORE ORDERS MANAGER
        </h1>
      </div>

      {!loading && !dbConnected && (
        <div className="rounded-2xl border border-[#0E0F12]/10 bg-white px-5 py-3 font-mono text-[11px] text-[#52525B]">
          PostgreSQL not connected yet. Orders placed via /store will appear
          here once DATABASE_URL is configured.
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#0E0F12]/[0.08] bg-white">
        <table className="w-full min-w-[820px] text-left">
          <thead className="border-b border-[#0E0F12]/10 bg-[#F8F9FA] font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
            <tr>
              <th className="px-5 py-3.5">ORDER ID</th>
              <th className="px-4 py-3.5">DATE</th>
              <th className="px-4 py-3.5">CUSTOMER</th>
              <th className="px-4 py-3.5">PINCODE</th>
              <th className="px-4 py-3.5">TOTAL</th>
              <th className="px-4 py-3.5">PAYMENT</th>
              <th className="px-5 py-3.5">ORDER STATUS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0E0F12]/[0.06] text-[13px]">
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-12 text-center font-mono text-[12px] text-[#52525B]"
                >
                  {loading ? "Loading orders..." : "No store orders yet."}
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => setSelectedOrder(order)}
                  className="cursor-pointer hover:bg-[#F8F9FA]"
                >
                  <td className="px-5 py-4 font-mono text-[12px] font-bold text-[#0E0F12]">
                    {order.orderRef}
                  </td>
                  <td className="px-4 py-4 font-mono text-[11px] text-[#52525B]">
                    {new Date(order.createdAt).toLocaleDateString("en-IN")}
                  </td>
                  <td
                    className="px-4 py-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <p className="font-semibold text-[#0E0F12]">
                      {order.customerName}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2.5 font-mono text-[11px]">
                      <a
                        href={`tel:+91${order.customerPhone}`}
                        className="inline-flex items-center gap-1 text-[#52525B] hover:text-[#0E0F12]"
                      >
                        <Phone className="h-3 w-3" />
                        {order.customerPhone}
                      </a>
                      <a
                        href={`https://wa.me/91${order.customerPhone}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 font-bold text-[#E60000] hover:underline"
                      >
                        WA <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>
                  </td>
                  <td className="px-4 py-4 font-mono text-[12px]">
                    {order.pincode}
                  </td>
                  <td className="px-4 py-4 font-display font-bold">
                    {formatInr(order.totalInr)}
                  </td>
                  <td className="px-4 py-4 font-mono text-[11px] uppercase text-[#52525B]">
                    {order.paymentStatus}
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3 py-1 font-mono text-[10.5px] font-bold uppercase text-[#0E0F12]">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          order.orderStatus === "cancelled"
                            ? "bg-[#E60000]"
                            : "bg-[#0E0F12]"
                        }`}
                      />
                      {order.orderStatus}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Order Detail Drawer */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#0E0F12]/40 backdrop-blur-sm"
          onClick={() => setSelectedOrder(null)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#0E0F12]/10 pb-4">
              <div>
                <p className="font-mono text-[10px] font-bold text-[#E60000]">
                  ORDER DETAILS
                </p>
                <h2 className="font-display text-[20px] font-extrabold text-[#0E0F12]">
                  {selectedOrder.orderRef}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-full p-1.5 text-[#52525B] hover:text-[#0E0F12]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto py-5">
              <div className="rounded-2xl bg-[#F8F9FA] p-4 font-mono text-[11.5px]">
                <p className="font-bold text-[#0E0F12]">
                  {selectedOrder.customerName}
                </p>
                <p className="mt-1 text-[#52525B]">
                  +91 {selectedOrder.customerPhone} · Pincode:{" "}
                  {selectedOrder.pincode}
                </p>
              </div>

              <div>
                <p className="mb-2 font-mono text-[10px] font-bold text-[#52525B]">
                  ITEMS PURCHASED
                </p>
                <div className="space-y-2">
                  {(selectedOrder.items ?? []).map((item, idx) => (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="flex items-center justify-between rounded-xl border border-[#0E0F12]/10 p-3 text-[13px]"
                    >
                      <div>
                        <p className="font-semibold text-[#0E0F12]">
                          {item.title}
                        </p>
                        <p className="font-mono text-[11px] text-[#52525B]">
                          Qty: {item.qty}
                        </p>
                      </div>
                      <span className="font-mono font-bold text-[#0E0F12]">
                        {formatInr(item.priceInr * item.qty)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 font-mono text-[10px] font-bold text-[#52525B]">
                  UPDATE ORDER STATUS
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {ORDER_STATUSES.map((status) => {
                    const active = selectedOrder.orderStatus === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        disabled={updating}
                        onClick={() =>
                          updateOrderStatus(selectedOrder.id, status)
                        }
                        className={`cursor-pointer rounded-xl py-2.5 font-mono text-[11px] font-bold uppercase transition-colors ${
                          active
                            ? "bg-[#0E0F12] text-white"
                            : "border border-[#0E0F12]/12 bg-[#F8F9FA] text-[#0E0F12] hover:border-[#0E0F12]"
                        }`}
                      >
                        {status}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="border-t border-[#0E0F12]/10 pt-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-[#52525B]">
                  TOTAL
                </span>
                <span className="font-display text-[22px] font-extrabold text-[#0E0F12]">
                  {formatInr(selectedOrder.totalInr)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
