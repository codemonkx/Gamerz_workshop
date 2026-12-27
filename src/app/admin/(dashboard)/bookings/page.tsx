"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Plus, X } from "lucide-react";
import { formatInr } from "@/lib/storeCatalog";
import { adminWalkInBookingSchema } from "@/lib/validation";
import { StudioSelect } from "@/components/admin/StudioSelect";

type BookingStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "completed"
  | "cancelled";

interface AdminBooking {
  id: string;
  bookingRef: string;
  zone: "standard" | "pro" | "bootcamp";
  bookingDate: string;
  startTime: string;
  duration: "1hr" | "3hr" | "5hr" | "night";
  seatCount: number;
  seatIds: string[];
  totalInr: number;
  customerName: string;
  customerPhone: string;
  paymentMethod: "online" | "venue";
  status: BookingStatus;
}

type DateTab = "today" | "upcoming" | "past" | "all";
type ZoneFilter = "all" | "standard" | "pro" | "bootcamp";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [dbConnected, setDbConnected] = useState(true);
  const [loading, setLoading] = useState(true);
  const [dateTab, setDateTab] = useState<DateTab>("today");
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>("all");
  const [walkInOpen, setWalkInOpen] = useState(false);

  // Manual Walk-In Form
  const [wZone, setWZone] = useState<"standard" | "pro" | "bootcamp">("pro");
  const [wDate, setWDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [wTime, setWTime] = useState("3:00 PM");
  const [wDuration, setWDuration] = useState<"1hr" | "3hr" | "5hr" | "night">(
    "1hr"
  );
  const [wSeats, setWSeats] = useState("S1");
  const [wName, setWName] = useState("");
  const [wPhone, setWPhone] = useState("");
  const [wTotal, setWTotal] = useState("200");
  const [wError, setWError] = useState<string | null>(null);
  const [wSubmitting, setWSubmitting] = useState(false);

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get("tab");
    if (tab === "today" || tab === "upcoming" || tab === "past" || tab === "all") {
      setDateTab(tab);
    }

    fetch("/api/admin/bookings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setDbConnected(Boolean(data.dbConnected));
          setBookings(data.bookings ?? []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (zoneFilter !== "all" && b.zone !== zoneFilter) return false;
      if (dateTab === "today" && b.bookingDate !== todayStr) return false;
      if (dateTab === "upcoming" && b.bookingDate <= todayStr) return false;
      if (dateTab === "past" && b.bookingDate >= todayStr) return false;
      return true;
    });
  }, [bookings, dateTab, zoneFilter, todayStr]);

  const updateStatus = async (id: string, status: BookingStatus) => {
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? data.booking : b))
      );
    }
  };

  const handleWalkInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWError(null);
    const seatIds = wSeats
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);

    const payload = {
      zone: wZone,
      date: wDate,
      timeSlot: wTime,
      duration: wDuration,
      seatCount: seatIds.length || 1,
      seatIds,
      customerName: wName,
      customerPhone: wPhone,
      paymentMethod: "venue" as const,
      totalInr: Number(wTotal),
    };

    const parsed = adminWalkInBookingSchema.safeParse(payload);
    if (!parsed.success) {
      setWError(parsed.error.issues[0]?.message ?? "Check booking inputs.");
      return;
    }

    setWSubmitting(true);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) {
        setWError(data.error || "Could not create walk-in booking.");
        return;
      }
      setBookings((prev) => [data.booking, ...prev]);
      setWalkInOpen(false);
    } finally {
      setWSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
            ARENA OPERATIONS // SEAT ALLOCATION
          </p>
          <h1 className="font-display mt-1 text-[28px] font-extrabold tracking-tight text-[#0E0F12]">
            GAMING CENTRE BOOKINGS
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setWalkInOpen(true)}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#0E0F12] px-5 text-[13px] font-semibold text-white transition-transform hover:scale-[1.02]"
        >
          <Plus className="h-4 w-4" />
          Manual Walk-In Booking
        </button>
      </div>

      {!loading && !dbConnected && (
        <div className="rounded-2xl border border-[#0E0F12]/10 bg-white px-5 py-3 font-mono text-[11px] text-[#52525B]">
          PostgreSQL not connected yet. Arena bookings from /gaming-centre will
          appear here once DATABASE_URL is configured.
        </div>
      )}

      {/* Filter Tabs + Zone Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0E0F12]/[0.08] bg-white p-4">
        <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#F5F5F7] p-1">
          {(["today", "upcoming", "past", "all"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setDateTab(t)}
              className={`cursor-pointer rounded-full px-4 py-1.5 font-mono text-[11px] font-bold uppercase transition-colors ${
                dateTab === t
                  ? "bg-[#0E0F12] text-white"
                  : "text-[#52525B] hover:text-[#0E0F12]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <StudioSelect
          ariaLabel="Zone filter"
          value={zoneFilter}
          onChange={(val) => setZoneFilter(val as ZoneFilter)}
          className="w-56"
          options={[
            { value: "all", label: "All Zones" },
            { value: "standard", label: "Standard Arena (240Hz)" },
            { value: "pro", label: "Pro 360Hz Zone" },
            { value: "bootcamp", label: "Bootcamp Room" },
          ]}
        />
      </div>

      {/* Bookings Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#0E0F12]/[0.08] bg-white">
        <table className="w-full min-w-[920px] text-left">
          <thead className="border-b border-[#0E0F12]/10 bg-[#F8F9FA] font-mono text-[10px] font-bold tracking-[0.06em] text-[#52525B]">
            <tr>
              <th className="px-5 py-3.5">BOOKING ID</th>
              <th className="px-4 py-3.5">DATE &amp; TIME</th>
              <th className="px-4 py-3.5">ZONE &amp; SEATS</th>
              <th className="px-4 py-3.5">PLAYER</th>
              <th className="px-4 py-3.5">TOTAL / TYPE</th>
              <th className="px-4 py-3.5">STATUS</th>
              <th className="px-5 py-3.5 text-right">QUICK ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0E0F12]/[0.06] text-[13px]">
            {filteredBookings.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-12 text-center font-mono text-[12px] text-[#52525B]"
                >
                  {loading
                    ? "Loading bookings..."
                    : "No bookings found for this filter."}
                </td>
              </tr>
            ) : (
              filteredBookings.map((b) => (
                <tr key={b.id} className="hover:bg-[#F8F9FA]/60">
                  <td className="px-5 py-4 font-mono text-[12px] font-bold text-[#0E0F12]">
                    {b.bookingRef}
                  </td>
                  <td className="px-4 py-4 font-mono text-[11.5px]">
                    <p className="font-bold text-[#0E0F12]">{b.bookingDate}</p>
                    <p className="text-[#52525B]">
                      {b.startTime} · {b.duration}
                    </p>
                  </td>
                  <td className="px-4 py-4 font-mono text-[11.5px]">
                    <p className="font-bold uppercase text-[#0E0F12]">
                      {b.zone}
                    </p>
                    <p className="text-[#52525B]">{b.seatIds.join(", ")}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-[#0E0F12]">
                      {b.customerName}
                    </p>
                    <a
                      href={`https://wa.me/91${b.customerPhone}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#E60000] hover:underline"
                    >
                      +91 {b.customerPhone}
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-display font-bold">
                      {formatInr(b.totalInr)}
                    </p>
                    <p className="font-mono text-[10px] uppercase text-[#52525B]">
                      {b.paymentMethod}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#0E0F12]">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          b.status === "cancelled"
                            ? "bg-[#E60000]"
                            : "bg-[#0E0F12]"
                        }`}
                      />
                      {b.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      {b.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(b.id, "confirmed")}
                          className="cursor-pointer rounded-full bg-[#0E0F12] px-3 py-1 font-mono text-[10px] font-bold text-white"
                        >
                          Confirm
                        </button>
                      )}
                      {(b.status === "confirmed" || b.status === "pending") && (
                        <button
                          type="button"
                          onClick={() => updateStatus(b.id, "checked_in")}
                          className="cursor-pointer rounded-full border border-[#0E0F12]/20 bg-white px-3 py-1 font-mono text-[10px] font-bold text-[#0E0F12] hover:border-[#0E0F12]"
                        >
                          Check In
                        </button>
                      )}
                      {b.status === "checked_in" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(b.id, "completed")}
                          className="cursor-pointer rounded-full bg-[#0E0F12] px-3 py-1 font-mono text-[10px] font-bold text-white"
                        >
                          Complete
                        </button>
                      )}
                      {b.status !== "cancelled" && b.status !== "completed" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(b.id, "cancelled")}
                          className="cursor-pointer rounded-full border border-[#E60000]/30 px-3 py-1 font-mono text-[10px] font-bold text-[#E60000] hover:bg-[#E60000] hover:text-white"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Manual Walk-In Booking Modal */}
      {walkInOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0F12]/45 p-4 backdrop-blur-sm"
          onClick={() => setWalkInOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[24px] bg-white p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#0E0F12]/10 pb-4">
              <div>
                <p className="font-mono text-[10px] font-bold text-[#E60000]">
                  WALK-IN RESERVATION
                </p>
                <h2 className="font-display text-[20px] font-extrabold text-[#0E0F12]">
                  BLOCK ARENA SEATS
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWalkInOpen(false)}
                className="rounded-full p-1.5 text-[#52525B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleWalkInSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    ZONE
                  </label>
                  <StudioSelect
                    ariaLabel="Zone"
                    value={wZone}
                    onChange={(val) =>
                      setWZone(val as "standard" | "pro" | "bootcamp")
                    }
                    options={[
                      { value: "standard", label: "Standard Arena" },
                      { value: "pro", label: "Pro 360Hz Zone" },
                      { value: "bootcamp", label: "Bootcamp Room" },
                    ]}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    DATE
                  </label>
                  <input
                    type="date"
                    value={wDate}
                    onChange={(e) => setWDate(e.target.value)}
                    className="h-10 w-full rounded-xl border border-neutral-200 bg-[#F8F9FA] px-3 font-mono text-[12px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    START TIME
                  </label>
                  <StudioSelect
                    ariaLabel="Start Time"
                    value={wTime}
                    onChange={setWTime}
                    options={[
                      { value: "1:00 PM", label: "1:00 PM" },
                      { value: "3:00 PM", label: "3:00 PM" },
                      { value: "5:00 PM", label: "5:00 PM" },
                      { value: "7:00 PM", label: "7:00 PM" },
                    ]}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    DURATION
                  </label>
                  <StudioSelect
                    ariaLabel="Duration"
                    value={wDuration}
                    onChange={(val) =>
                      setWDuration(val as "1hr" | "3hr" | "5hr" | "night")
                    }
                    options={[
                      { value: "1hr", label: "1 Hr" },
                      { value: "3hr", label: "3 Hrs" },
                      { value: "5hr", label: "5 Hrs" },
                      { value: "night", label: "Night Pass" },
                    ]}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    SEATS (COMMA SEPARATED)
                  </label>
                  <input
                    type="text"
                    value={wSeats}
                    onChange={(e) => setWSeats(e.target.value)}
                    placeholder="S1, S3"
                    className="h-10 w-full rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-3 font-mono text-[12px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    TOTAL (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={wTotal}
                    onChange={(e) => setWTotal(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-3 font-mono text-[12px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    CUSTOMER NAME
                  </label>
                  <input
                    type="text"
                    required
                    value={wName}
                    onChange={(e) => setWName(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-3 text-[13px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-[#52525B]">
                    10-DIGIT MOBILE
                  </label>
                  <input
                    type="tel"
                    required
                    value={wPhone}
                    onChange={(e) => setWPhone(e.target.value)}
                    placeholder="9876543210"
                    className="h-10 w-full rounded-xl border border-[#0E0F12]/15 bg-[#F8F9FA] px-3 font-mono text-[12px]"
                  />
                </div>
              </div>

              {wError && (
                <p className="rounded-xl bg-[#E60000]/10 px-3.5 py-2 font-mono text-[11px] font-semibold text-[#E60000]">
                  {wError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setWalkInOpen(false)}
                  className="cursor-pointer rounded-full border border-[#0E0F12]/15 px-5 py-2.5 text-[12.5px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={wSubmitting}
                  className="cursor-pointer rounded-full bg-[#0E0F12] px-6 py-2.5 text-[12.5px] font-semibold text-white"
                >
                  {wSubmitting ? "Saving..." : "Confirm Walk-In"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
