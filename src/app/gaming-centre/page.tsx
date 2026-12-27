"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "next-view-transitions";
import {
  CheckCircle2,
  Clock,
  Cpu,
  ExternalLink,
  MapPin,
  Monitor,
  Users,
} from "lucide-react";
import { format, startOfDay } from "date-fns";
import { StudioDatePicker } from "@/components/StudioDatePicker";
import { bookingSchema } from "@/lib/validation";
import { WORKSHOP_INFO } from "@/lib/workshop";
import { formatInr } from "@/lib/storeCatalog";

type ZoneId = "standard" | "pro" | "bootcamp";
type DurationId = "1hr" | "3hr" | "5hr" | "night";

interface GamingZone {
  id: ZoneId;
  name: string;
  badge: string;
  hz: string;
  gpu: string;
  cpu: string;
  monitor: string;
  peripherals: string;
  hourlyInr: number;
  packages: {
    "1hr": number;
    "3hr": number;
    "5hr": number;
    night: number;
  };
  desc: string;
  perSeat: boolean;
}

const GAMING_ZONES: GamingZone[] = [
  {
    id: "standard",
    name: "Standard Arena — 240Hz",
    badge: "16 STATIONS",
    hz: "240Hz",
    gpu: "NVIDIA GeForce RTX 5070 12GB",
    cpu: "AMD Ryzen 7 9700X",
    monitor: '24.5" 240Hz Fast-IPS (0.5ms)',
    peripherals: "Mechanical TKL · 8000Hz Mouse · Acoustic Headset",
    hourlyInr: 120,
    packages: {
      "1hr": 120,
      "3hr": 320,
      "5hr": 500,
      night: 650,
    },
    desc: "Calibrated competitive rigs for Valorant, CS2, Apex Legends, and high-FPS ranked grinds.",
    perSeat: true,
  },
  {
    id: "pro",
    name: "Pro / Tournament Zone — 360Hz",
    badge: "8 FLAGSHIP SEATS",
    hz: "360Hz",
    gpu: "NVIDIA GeForce RTX 5080 16GB",
    cpu: "AMD Ryzen 7 9800X3D",
    monitor: '27" 360Hz QD-OLED (0.03ms)',
    peripherals: "Hall-Effect Rapid Trigger · Superlight Pro Mouse",
    hourlyInr: 200,
    packages: {
      "1hr": 200,
      "3hr": 540,
      "5hr": 850,
      night: 1100,
    },
    desc: "Zero-latency 3D V-Cache tournament stage tuned to 24 dBA acoustics with custom BIOS profiles.",
    perSeat: true,
  },
  {
    id: "bootcamp",
    name: "Private Bootcamp Room",
    badge: "5-PC SQUAD SUITE",
    hz: "360Hz",
    gpu: "5× NVIDIA GeForce RTX 5090 / 5080",
    cpu: "AMD Ryzen 9 9950X3D",
    monitor: '27" 360Hz OLED + 55" VOD Review Screen',
    peripherals: "Custom Pro Peripherals · Sound-Isolated Room",
    hourlyInr: 999,
    packages: {
      "1hr": 999,
      "3hr": 2699,
      "5hr": 4200,
      night: 5500,
    },
    desc: "Sound-isolated private squad suite built for scrims, college LAN teams, and weekend marathons.",
    perSeat: false,
  },
];

const TIME_SLOTS = [
  { id: "11:00 AM", available: false },
  { id: "1:00 PM", available: true },
  { id: "3:00 PM", available: true },
  { id: "5:00 PM", available: true },
  { id: "7:00 PM", available: true },
  { id: "9:00 PM", available: false },
];

const DURATIONS: Array<{ id: DurationId; label: string; sub: string }> = [
  { id: "1hr", label: "1 Hr", sub: "Standard" },
  { id: "3hr", label: "3 Hrs", sub: "Save 10%" },
  { id: "5hr", label: "5 Hrs", sub: "Session Pack" },
  { id: "night", label: "Night Pass", sub: "10 PM – 4 AM" },
];

const ARENA_SEATS = [
  { id: "S1", occupied: false },
  { id: "S2", occupied: true },
  { id: "S3", occupied: false },
  { id: "S4", occupied: false },
  { id: "S5", occupied: false },
  { id: "S6", occupied: true },
  { id: "S7", occupied: false },
  { id: "S8", occupied: false },
  { id: "S9", occupied: false },
  { id: "S10", occupied: false },
];

export default function GamingCentrePage() {
  const [selectedZoneId, setSelectedZoneId] = useState<ZoneId>("pro");
  const [selectedDate, setSelectedDate] = useState<Date>(() =>
    startOfDay(new Date())
  );
  const [selectedTime, setSelectedTime] = useState("3:00 PM");
  const [selectedDuration, setSelectedDuration] = useState<DurationId>("3hr");
  const [seatCount, setSeatCount] = useState<number>(2);
  const [pickedSeats, setPickedSeats] = useState<string[]>(["S1", "S3"]);
  const [playerName, setPlayerName] = useState("");
  const [playerPhone, setPlayerPhone] = useState("");
  const [formErrors, setFormErrors] = useState<{
    customerName?: string;
    customerPhone?: string;
    general?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState<{
    id: string;
    method: string;
  } | null>(null);

  const zone = useMemo(
    () => GAMING_ZONES.find((z) => z.id === selectedZoneId) ?? GAMING_ZONES[1],
    [selectedZoneId]
  );

  const totalPriceInr = useMemo(() => {
    const unitPrice = zone.packages[selectedDuration];
    return zone.perSeat ? unitPrice * seatCount : unitPrice;
  }, [zone, selectedDuration, seatCount]);

  const toggleSeat = (seatId: string) => {
    setPickedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.length > 1 ? prev.filter((s) => s !== seatId) : prev;
      }
      const next = [...prev, seatId];
      if (next.length > seatCount) {
        return next.slice(next.length - seatCount);
      }
      return next;
    });
  };

  const handleSeatCountChange = (count: number) => {
    setSeatCount(count);
    const available = ARENA_SEATS.filter((s) => !s.occupied).map((s) => s.id);
    setPickedSeats(available.slice(0, count));
  };

  const handleBook = async (method: "Online Payment" | "Pay at Venue") => {
    setFormErrors({});
    const payload = {
      zone: selectedZoneId,
      date: format(selectedDate, "yyyy-MM-dd"),
      timeSlot: selectedTime,
      duration: selectedDuration,
      seatCount: zone.perSeat ? seatCount : 5,
      seatIds: zone.perSeat ? pickedSeats : ["BOOTCAMP-SUITE"],
      customerName: playerName,
      customerPhone: playerPhone,
      paymentMethod: method === "Online Payment" ? ("online" as const) : ("venue" as const),
      totalInr: totalPriceInr,
    };

    const parsed = bookingSchema.safeParse(payload);
    if (!parsed.success) {
      const errs = parsed.error.flatten().fieldErrors;
      setFormErrors({
        customerName: errs.customerName?.[0],
        customerPhone: errs.customerPhone?.[0],
        general: errs.seatIds?.[0] || errs.date?.[0],
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json();
      if (!res.ok) {
        setFormErrors({ general: json.error || "Unable to complete booking." });
        return;
      }

      if (method === "Online Payment") {
        await fetch("/api/payments/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amountInr: totalPriceInr,
            purpose: "arena_booking",
            referenceId: json.bookingRef,
          }),
        });
      }

      setBookingConfirmed({ id: json.bookingRef, method });
    } catch {
      setFormErrors({ general: "Network error. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const buildBookingWhatsAppUrl = () => {
    if (!bookingConfirmed) return "#";
    const formattedDate = format(selectedDate, "EEE, dd MMM yyyy");
    const lines = [
      `*${WORKSHOP_INFO.name} — Gaming Arena Booking (${bookingConfirmed.id})*`,
      `Name: ${playerName || "Player"}`,
      `Phone: ${playerPhone || "N/A"}`,
      `Zone: ${zone.name}`,
      `Date & Time: ${formattedDate} at ${selectedTime}`,
      `Duration: ${DURATIONS.find((d) => d.id === selectedDuration)?.label}`,
      `Seats: ${zone.perSeat ? `${seatCount} (${pickedSeats.join(", ")})` : "Full 5-PC Bootcamp Suite"}`,
      `Total: ${formatInr(totalPriceInr)} (${bookingConfirmed.method})`,
    ];
    return `https://wa.me/${WORKSHOP_INFO.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  return (
    <div className="min-h-screen bg-white text-[#0E0F12]">
      {/* 1. HERO SECTION */}
      <section className="bg-gradient-to-b from-[#F2F4F7] via-[#FFFFFF] to-[#F5F5F7] pb-16 pt-28 lg:pt-32">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <div className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-[#0E0F12]/10 bg-white px-4 py-1.5 font-mono text-[10.5px] font-bold text-[#0E0F12] shadow-sm">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E60000]" />
                <span>GAMERZWORKSHOP ARENA</span>
                <span className="text-[#0E0F12]/25">·</span>
                <span className="inline-flex items-center gap-1 text-[#52525B]">
                  <MapPin className="h-3 w-3 text-[#E60000]" />
                  Gate No. 1, Gaya College, Ram Pur, Gaya
                </span>
              </div>

              <h1 className="font-display mt-5 text-[44px] font-extrabold leading-[0.95] tracking-tight text-[#0E0F12] sm:text-[56px] lg:text-[64px]">
                360HZ ESPORTS &amp; BOOTCAMP ARENA.
              </h1>

              <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-[#52525B]">
                Experience the exact custom-tuned RTX 50-Series and Ryzen X3D
                machines we build in-house—calibrated for zero-throttle
                competitive play, 24 dBA acoustics, and squad bootcamps.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href="#booking-widget"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0E0F12] px-7 py-3.5 text-[14px] font-semibold text-white transition-transform hover:scale-[1.02]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                  Book a Seat ↓
                </a>

                <div className="inline-flex items-center gap-2 rounded-full border border-[#0E0F12]/12 bg-white px-5 py-3 font-mono text-[11px] font-semibold text-[#0E0F12]">
                  <Clock className="h-3.5 w-3.5 text-[#E60000]" />
                  {WORKSHOP_INFO.hours}
                </div>
              </div>
            </div>

            {/* Right Arena Visual Card */}
            <div className="relative overflow-hidden rounded-[28px] border border-[#0E0F12]/10 bg-[#0E0F12] p-8 text-white shadow-[0_24px_60px_rgba(14,15,18,0.16)]">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#A1A1AA]">
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                  LIVE ARENA TELEMETRY
                </span>
                <span>29 STATIONS</span>
              </div>

              <div className="my-6 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/gallery-desk.jpg"
                  alt="GAMERZWORKSHOP Gaming Arena"
                  className="h-[220px] w-full rounded-2xl object-cover"
                />
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-5 font-mono">
                <div>
                  <p className="text-[10px] text-[#A1A1AA]">DISPLAYS</p>
                  <p className="mt-1 text-[14px] font-bold text-white">
                    240Hz–360Hz
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#A1A1AA]">FIBER PING</p>
                  <p className="mt-1 text-[14px] font-bold text-white">
                    &lt; 12ms LAN
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#A1A1AA]">STARTS AT</p>
                  <p className="mt-1 text-[14px] font-bold text-[#E60000]">
                    ₹120 / HR
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. GAMING ZONES / ARENA SHOWCASE */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
                01 // ARENA ZONES &amp; SPECS
              </p>
              <h2 className="font-display mt-2 text-[32px] font-extrabold tracking-[-0.02em] text-[#0E0F12] sm:text-[40px]">
                CHOOSE YOUR BATTLEFIELD.
              </h2>
            </div>
            <p className="font-mono text-[11px] text-[#52525B]">
              ALL RIGS STRESS-TESTED &amp; TUNED IN-HOUSE
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {GAMING_ZONES.map((z) => {
              const active = z.id === selectedZoneId;
              return (
                <article
                  key={z.id}
                  className={`flex flex-col justify-between rounded-[24px] bg-white p-7 transition-all ${
                    active
                      ? "border-2 border-[#0E0F12] shadow-[0_20px_50px_rgba(14,15,18,0.08)]"
                      : "border border-[#0E0F12]/10 hover:border-[#0E0F12]/30"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold tracking-[0.08em] text-[#52525B]">
                        {z.badge}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3 py-1 font-mono text-[10px] font-bold text-[#0E0F12]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                        {z.hz}
                      </span>
                    </div>

                    <h3 className="font-display mt-4 text-[22px] font-extrabold tracking-[-0.01em] text-[#0E0F12]">
                      {z.name}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#52525B]">
                      {z.desc}
                    </p>

                    <div className="mt-6 space-y-2.5 border-y border-[#0E0F12]/10 py-4 font-mono text-[11.5px]">
                      <div className="flex items-center gap-2 text-[#0E0F12]">
                        <Cpu className="h-3.5 w-3.5 shrink-0 text-[#E60000]" />
                        <span>{z.gpu}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[#52525B]">
                        <Cpu className="h-3.5 w-3.5 shrink-0 text-[#0E0F12]" />
                        <span>{z.cpu}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[#52525B]">
                        <Monitor className="h-3.5 w-3.5 shrink-0 text-[#0E0F12]" />
                        <span>{z.monitor}</span>
                      </div>
                      <p className="pt-1 text-[10.5px] text-[#71717A]">
                        {z.peripherals}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="font-display text-[28px] font-extrabold text-[#0E0F12]">
                          {formatInr(z.hourlyInr)}
                        </span>
                        <span className="ml-1 font-mono text-[11px] text-[#52525B]">
                          / hr {z.perSeat ? "per seat" : "(5 PCs)"}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-[#52525B]">
                        Night: {formatInr(z.packages.night)}
                      </span>
                    </div>

                    <a
                      href="#booking-widget"
                      onClick={() => setSelectedZoneId(z.id)}
                      className={`mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-[13px] font-semibold transition-colors ${
                        active
                          ? "bg-[#0E0F12] text-white"
                          : "border border-[#0E0F12]/20 bg-white text-[#0E0F12] hover:border-[#0E0F12]"
                      }`}
                    >
                      {active ? "Selected for Booking ↓" : "Select Zone ↓"}
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE PRE-BOOKING WIDGET */}
      <section id="booking-widget" className="bg-[#F5F5F7] py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="mb-10">
            <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
              02 // ONLINE PRE-BOOKING
            </p>
            <h2 className="font-display mt-2 text-[32px] font-extrabold tracking-[-0.02em] text-[#0E0F12] sm:text-[40px]">
              RESERVE YOUR SESSION.
            </h2>
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.35fr_1fr]">
            {/* Left Steps 1–3 */}
            <div className="space-y-6">
              {/* Step 1: Zone */}
              <div className="rounded-[24px] border border-[#0E0F12]/10 bg-white p-6 sm:p-7">
                <p className="font-mono text-[10px] font-bold tracking-[0.08em] text-[#E60000]">
                  STEP 01 // CHOOSE ZONE
                </p>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {GAMING_ZONES.map((z) => {
                    const active = z.id === selectedZoneId;
                    return (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => {
                          setSelectedZoneId(z.id);
                          setBookingConfirmed(null);
                        }}
                        className={`cursor-pointer rounded-2xl p-4 text-left transition-all ${
                          active
                            ? "border-2 border-[#0E0F12] bg-white shadow-sm"
                            : "border border-[#0E0F12]/12 bg-[#F8F9FA] hover:border-[#0E0F12]/35"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold text-[#52525B]">
                            {z.hz}
                          </span>
                          {active && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                          )}
                        </div>
                        <p className="mt-1.5 text-[14px] font-bold text-[#0E0F12]">
                          {z.id === "standard"
                            ? "Standard Arena"
                            : z.id === "pro"
                              ? "Pro 360Hz Zone"
                              : "Bootcamp Room"}
                        </p>
                        <p className="mt-1 font-mono text-[11px] font-semibold text-[#52525B]">
                          {formatInr(z.hourlyInr)}/hr
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Date, Time & Duration */}
              <div className="rounded-[24px] border border-[#0E0F12]/10 bg-white p-6 sm:p-7">
                <p className="font-mono text-[10px] font-bold tracking-[0.08em] text-[#E60000]">
                  STEP 02 // DATE, START TIME &amp; DURATION
                </p>

                <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <StudioDatePicker
                    value={selectedDate}
                    onChange={(d) => {
                      setSelectedDate(d);
                      setBookingConfirmed(null);
                    }}
                  />

                  <div>
                    <p className="mb-2 font-mono text-[11px] font-bold text-[#52525B]">
                      DURATION
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {DURATIONS.map((d) => {
                        const active = d.id === selectedDuration;
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                              setSelectedDuration(d.id);
                              setBookingConfirmed(null);
                            }}
                            className={`cursor-pointer rounded-xl px-2 py-2 text-center transition-all ${
                              active
                                ? "bg-[#0E0F12] text-white"
                                : "border border-[#0E0F12]/12 bg-[#F8F9FA] text-[#0E0F12] hover:border-[#0E0F12]/35"
                            }`}
                          >
                            <span className="block text-[12px] font-bold">
                              {d.label}
                            </span>
                            <span
                              className={`block font-mono text-[9px] ${
                                active ? "text-[#D4D4D8]" : "text-[#71717A]"
                              }`}
                            >
                              {d.sub}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="mb-2 font-mono text-[11px] font-bold text-[#52525B]">
                    START TIME SLOTS
                  </p>
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                    {TIME_SLOTS.map((slot) => {
                      const active = selectedTime === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => {
                            setSelectedTime(slot.id);
                            setBookingConfirmed(null);
                          }}
                          className={`rounded-xl py-2.5 font-mono text-[11px] font-semibold transition-all ${
                            !slot.available
                              ? "cursor-not-allowed border border-[#0E0F12]/5 bg-[#F4F4F5] text-[#A1A1AA] line-through"
                              : active
                                ? "cursor-pointer bg-[#0E0F12] text-white"
                                : "cursor-pointer border border-[#0E0F12]/12 bg-[#F8F9FA] text-[#0E0F12] hover:border-[#0E0F12]"
                          }`}
                        >
                          {slot.id}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Step 3: Seats & Visual Seat Grid */}
              <div className="rounded-[24px] border border-[#0E0F12]/10 bg-white p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-mono text-[10px] font-bold tracking-[0.08em] text-[#E60000]">
                    STEP 03 // NUMBER OF SEATS &amp; ARENA MAP
                  </p>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#52525B]">
                    <Users className="h-3.5 w-3.5" />
                    {zone.perSeat ? `${seatCount} Player(s)` : "5-PC Private Room"}
                  </span>
                </div>

                {zone.perSeat && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleSeatCountChange(num)}
                        className={`cursor-pointer rounded-full px-4 py-2 font-mono text-[12px] font-bold transition-colors ${
                          seatCount === num
                            ? "bg-[#0E0F12] text-white"
                            : "border border-[#0E0F12]/15 bg-[#F8F9FA] text-[#0E0F12] hover:border-[#0E0F12]"
                        }`}
                      >
                        {num === 5 ? "5+ Seats" : `${num} Seat${num > 1 ? "s" : ""}`}
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-5 grid grid-cols-5 gap-2.5">
                  {ARENA_SEATS.map((seat) => {
                    const isPicked = pickedSeats.includes(seat.id);
                    return (
                      <button
                        key={seat.id}
                        type="button"
                        disabled={seat.occupied || !zone.perSeat}
                        onClick={() => toggleSeat(seat.id)}
                        className={`flex h-11 items-center justify-center rounded-xl font-mono text-[11px] font-bold transition-all ${
                          seat.occupied
                            ? "cursor-not-allowed bg-[#F4F4F5] text-[#A1A1AA]"
                            : isPicked || !zone.perSeat
                              ? "cursor-pointer border-2 border-[#0E0F12] bg-[#0E0F12] text-white"
                              : "cursor-pointer border border-[#0E0F12]/15 bg-[#F8F9FA] text-[#0E0F12] hover:border-[#0E0F12]"
                        }`}
                      >
                        {seat.id}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex flex-wrap gap-4 font-mono text-[10px] text-[#52525B]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded bg-[#0E0F12]" />{" "}
                    Selected
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded border border-[#0E0F12]/25 bg-[#F8F9FA]" />{" "}
                    Available
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded bg-[#F4F4F5]" />{" "}
                    Occupied
                  </span>
                </div>
              </div>
            </div>

            {/* Step 4: Summary Panel + Confirmation */}
            <div className="rounded-[24px] border border-[#0E0F12]/10 bg-white p-7 lg:sticky lg:top-24">
              {bookingConfirmed ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="py-4 text-center"
                >
                  <CheckCircle2 className="mx-auto h-11 w-11 text-[#E60000]" />
                  <p className="mt-4 font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
                    SEAT RESERVATION CONFIRMED
                  </p>
                  <h3 className="font-display mt-2 text-[26px] font-extrabold text-[#0E0F12]">
                    {bookingConfirmed.id}
                  </h3>
                  <p className="mt-2 text-[14px] text-[#52525B]">
                    {zone.name} · {format(selectedDate, "EEE, dd MMM yyyy")} at{" "}
                    {selectedTime}
                  </p>
                  <p className="mt-1 font-mono text-[12px] font-bold text-[#0E0F12]">
                    {formatInr(totalPriceInr)} · {bookingConfirmed.method}
                  </p>

                  <div className="mt-6 flex flex-col gap-3">
                    <a
                      href={buildBookingWhatsAppUrl()}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#0E0F12] text-[13px] font-semibold text-white"
                    >
                      Send Pass via WhatsApp
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setBookingConfirmed(null)}
                      className="cursor-pointer rounded-full border border-[#0E0F12]/15 py-2.5 text-[12px] font-semibold text-[#0E0F12]"
                    >
                      Modify Booking
                    </button>
                  </div>
                </motion.div>
              ) : (
                <>
                  <p className="font-mono text-[10px] font-bold tracking-[0.08em] text-[#E60000]">
                    STEP 04 // BOOKING SUMMARY
                  </p>
                  <h3 className="font-display mt-2 text-[24px] font-extrabold text-[#0E0F12]">
                    {zone.name}
                  </h3>

                  <div className="mt-5 space-y-2.5 border-y border-[#0E0F12]/10 py-4 font-mono text-[12px]">
                    <div className="flex justify-between">
                      <span className="text-[#52525B]">DATE &amp; TIME</span>
                      <span className="font-bold text-[#0E0F12]">
                        {format(selectedDate, "EEE, dd MMM yyyy")} ·{" "}
                        {selectedTime}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#52525B]">DURATION</span>
                      <span className="font-bold text-[#0E0F12]">
                        {
                          DURATIONS.find((d) => d.id === selectedDuration)
                            ?.label
                        }
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#52525B]">SEATS</span>
                      <span className="font-bold text-[#0E0F12]">
                        {zone.perSeat
                          ? `${seatCount} (${pickedSeats.join(", ")})`
                          : "Private 5-PC Suite"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-baseline justify-between">
                    <span className="font-mono text-[11px] font-bold text-[#52525B]">
                      TOTAL PAYABLE
                    </span>
                    <span className="font-display text-[32px] font-extrabold text-[#0E0F12]">
                      {formatInr(totalPriceInr)}
                    </span>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div>
                      <input
                        type="text"
                        value={playerName}
                        onChange={(e) => {
                          setPlayerName(e.target.value);
                          if (formErrors.customerName) {
                            setFormErrors((prev) => ({ ...prev, customerName: undefined }));
                          }
                        }}
                        placeholder="Your Name"
                        className={`h-11 w-full rounded-xl border bg-[#F8F9FA] px-4 text-[13px] text-[#0E0F12] focus:outline-none ${
                          formErrors.customerName
                            ? "border-[#E60000]"
                            : "border-[#0E0F12]/15 focus:border-[#0E0F12]"
                        }`}
                      />
                      {formErrors.customerName && (
                        <p className="mt-1 font-mono text-[10.5px] text-[#E60000]">
                          {formErrors.customerName}
                        </p>
                      )}
                    </div>
                    <div>
                      <input
                        type="tel"
                        value={playerPhone}
                        onChange={(e) => {
                          setPlayerPhone(e.target.value);
                          if (formErrors.customerPhone) {
                            setFormErrors((prev) => ({ ...prev, customerPhone: undefined }));
                          }
                        }}
                        placeholder="10-digit Mobile (+91 ...)"
                        className={`h-11 w-full rounded-xl border bg-[#F8F9FA] px-4 text-[13px] text-[#0E0F12] focus:outline-none ${
                          formErrors.customerPhone
                            ? "border-[#E60000]"
                            : "border-[#0E0F12]/15 focus:border-[#0E0F12]"
                        }`}
                      />
                      {formErrors.customerPhone && (
                        <p className="mt-1 font-mono text-[10.5px] text-[#E60000]">
                          {formErrors.customerPhone}
                        </p>
                      )}
                    </div>
                    {formErrors.general && (
                      <p className="font-mono text-[10.5px] text-[#E60000]">
                        {formErrors.general}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex flex-col gap-3">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleBook("Online Payment")}
                      className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0E0F12] text-[13px] font-semibold text-white transition-transform hover:scale-[1.01] disabled:opacity-60"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
                      {isSubmitting ? "Processing..." : "Confirm & Pay Online"}
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleBook("Pay at Venue")}
                      className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#0E0F12]/20 bg-white text-[13px] font-semibold text-[#0E0F12] transition-colors hover:border-[#0E0F12] disabled:opacity-60"
                    >
                      Reserve &amp; Pay at Venue
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. CROSS-SELL BANNER */}
      <section className="py-16">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-[#0E0F12] p-8 text-white lg:flex-row lg:items-center lg:p-12">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#E60000]">
                FROM ARENA TO DESK
              </p>
              <h2 className="font-display mt-2 text-[26px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[34px]">
                Loved the PC you played on? Build this exact rig for your home.
              </h2>
            </div>

            <Link
              href="/configurator"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-7 text-[14px] font-bold text-[#0E0F12] transition-transform hover:scale-[1.02]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#E60000]" />
              Open Custom PC Builder →
            </Link>
          </div>
        </div>
      </section>

      {/* 5. MATTE-BLACK ARCHITECTURAL FOOTER */}
      <footer className="bg-[#0E0F12] py-14 text-white lg:py-16">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-10 px-6 md:px-10 lg:px-12">
          <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
            <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/gw-logo.png"
                  alt="GW"
                  className="h-7 w-7 object-contain"
                />
                <span className="text-[16px] font-bold tracking-[-0.02em] text-white">
                  {WORKSHOP_INFO.name}
                </span>
              </div>
              <p className="max-w-[260px] text-[13px] leading-[1.55] text-[#A1A1AA]">
                Architectural custom PCs, hardware store, and 360Hz gaming
                arena in Gaya, Bihar.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#A1A1AA]">
                EXPLORE
              </h3>
              <Link
                href="/prebuilds"
                className="text-[13px] text-[#D4D4D8] hover:text-white"
              >
                Prebuilds
              </Link>
              <Link
                href="/store"
                className="text-[13px] text-[#D4D4D8] hover:text-white"
              >
                Hardware Store
              </Link>
              <Link
                href="/gaming-centre"
                className="text-[13px] text-[#D4D4D8] hover:text-white"
              >
                Gaming Centre
              </Link>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#A1A1AA]">
                WORKSHOP
              </h3>
              <Link
                href="/brands"
                className="text-[13px] text-[#D4D4D8] hover:text-white"
              >
                Partner Brands
              </Link>
              <Link
                href="/process"
                className="text-[13px] text-[#D4D4D8] hover:text-white"
              >
                24h Stress Testing
              </Link>
              <Link
                href="/support"
                className="text-[13px] text-[#D4D4D8] hover:text-white"
              >
                Support &amp; Warranty
              </Link>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#A1A1AA]">
                VISIT &amp; CONTACT
              </h3>
              <p className="text-[13px] leading-[1.55] text-[#D4D4D8]">
                {WORKSHOP_INFO.address}
              </p>
              <a
                href={WORKSHOP_INFO.phoneHref}
                className="font-mono text-[13px] font-semibold text-white hover:text-[#E60000]"
              >
                {WORKSHOP_INFO.phoneDisplay}
              </a>
              <p className="font-mono text-[11px] text-[#A1A1AA]">
                {WORKSHOP_INFO.hours}
              </p>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6">
            <p className="font-mono text-[11px] text-[#A1A1AA]">
              © 2026 {WORKSHOP_INFO.name}. ALL RIGHTS RESERVED.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
