"use client";

import { useEffect, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import { addDays, format, isSameDay, startOfDay } from "date-fns";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface StudioDatePickerProps {
  value: Date;
  onChange: (date: Date) => void;
}

export function StudioDatePicker({ value, onChange }: StudioDatePickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const today = startOfDay(new Date());
  const tomorrow = addDays(today, 1);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const isTodaySelected = isSameDay(value, today);
  const isTomorrowSelected = isSameDay(value, tomorrow);

  return (
    <div ref={containerRef}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#52525B]">
          <Calendar className="h-3.5 w-3.5" />
          SELECT DATE
        </span>

        {/* Quick-Select Strip */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onChange(today);
              setOpen(false);
            }}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
              isTodaySelected
                ? "bg-[#0E0F12] text-white"
                : "border border-[#0E0F12]/12 bg-[#F8F9FA] text-[#52525B] hover:border-[#0E0F12]/35 hover:text-[#0E0F12]"
            }`}
          >
            {isTodaySelected && (
              <span className="h-1 w-1 rounded-full bg-[#E60000]" />
            )}
            Today
          </button>
          <button
            type="button"
            onClick={() => {
              onChange(tomorrow);
              setOpen(false);
            }}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
              isTomorrowSelected
                ? "bg-[#0E0F12] text-white"
                : "border border-[#0E0F12]/12 bg-[#F8F9FA] text-[#52525B] hover:border-[#0E0F12]/35 hover:text-[#0E0F12]"
            }`}
          >
            {isTomorrowSelected && (
              <span className="h-1 w-1 rounded-full bg-[#E60000]" />
            )}
            Tomorrow
          </button>
        </div>
      </div>

      {/* Dedicated Relative Wrapper for Trigger + Popover */}
      <div className="relative">
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => setOpen((prev) => !prev)}
          className={`flex h-11 w-full cursor-pointer items-center justify-between rounded-xl border px-4 font-mono text-[13px] text-[#0E0F12] transition-colors focus:outline-none ${
            open
              ? "border-[#0E0F12] bg-white shadow-sm"
              : "border-[#0E0F12]/15 bg-[#F8F9FA] hover:border-[#0E0F12]/40"
          }`}
        >
          <span className="font-semibold">
            {format(value, "EEE, dd MMM yyyy")}
          </span>
          <Calendar className="h-4 w-4 text-[#52525B]" />
        </button>

        {/* Floating Calendar Popover */}
        <AnimatePresence>
          {open && (
            <motion.div
              role="dialog"
              aria-label="Choose session date"
              initial={{ opacity: 0, y: 4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-0 top-full z-50 mt-2 w-[310px] rounded-2xl border border-[#0E0F12]/12 bg-white p-4 shadow-[0_20px_50px_rgba(14,15,18,0.14)]"
            >
              <DayPicker
                mode="single"
                selected={value}
                onSelect={(day) => {
                  if (day) {
                    onChange(day);
                    setOpen(false);
                  }
                }}
                disabled={{ before: today }}
                defaultMonth={value}
                showOutsideDays
                classNames={{
                  root: "select-none",
                  months: "relative flex flex-col",
                  month: "",
                  month_caption: "mb-3 flex h-8 items-center pl-1",
                  caption_label:
                    "font-display text-[15px] font-extrabold tracking-tight text-[#0E0F12]",
                  nav: "absolute right-0 top-0 flex h-8 items-center gap-1",
                  button_previous:
                    "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#0E0F12]/10 bg-[#F8F9FA] text-[#0E0F12] transition-colors hover:border-[#0E0F12] focus:outline-none",
                  button_next:
                    "inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#0E0F12]/10 bg-[#F8F9FA] text-[#0E0F12] transition-colors hover:border-[#0E0F12] focus:outline-none",
                  month_grid: "w-full border-collapse",
                  weekdays: "grid grid-cols-7 mb-1",
                  weekday:
                    "text-center font-mono text-[10px] font-bold uppercase text-[#71717A] py-1",
                  week: "grid grid-cols-7 gap-y-1",
                  day: "flex items-center justify-center p-0.5",
                  day_button:
                    "relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl font-mono text-[12px] font-medium text-[#0E0F12] transition-colors hover:bg-[#F5F5F7] focus:outline-none",
                  selected:
                    "!bg-[#0E0F12] !text-white rounded-xl [&>button]:!bg-[#0E0F12] [&>button]:!text-white [&>button]:font-bold",
                  today:
                    "[&>button]:relative [&>button]:border [&>button]:border-[#E60000] [&>button]:font-bold [&>button]:after:content-[''] [&>button]:after:absolute [&>button]:after:bottom-1 [&>button]:after:left-1/2 [&>button]:after:-translate-x-1/2 [&>button]:after:h-1 [&>button]:after:w-1 [&>button]:after:rounded-full [&>button]:after:bg-[#E60000]",
                  outside: "opacity-35",
                  disabled:
                    "opacity-30 [&>button]:cursor-not-allowed [&>button]:hover:bg-transparent",
                }}
                components={{
                  Chevron: ({ orientation }) =>
                    orientation === "left" ? (
                      <ChevronLeft className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    ),
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
