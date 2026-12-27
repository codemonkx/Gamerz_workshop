import { NextResponse } from "next/server";
import { bookingSchema } from "@/lib/validation";
import { getDbPool } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const zone = searchParams.get("zone");
  const date = searchParams.get("date");
  const timeSlot = searchParams.get("timeSlot");

  const pool = getDbPool();
  if (pool && zone && date && timeSlot) {
    try {
      const { rows } = await pool.query<{ seat_ids: string[] }>(
        `
        SELECT seat_ids
        FROM public.bookings
        WHERE zone = $1
          AND booking_date = $2::date
          AND start_time = $3
          AND status IN ('pending', 'confirmed', 'checked_in')
        `,
        [zone, date, timeSlot]
      );
      const bookedSeats = Array.from(
        new Set(rows.flatMap((r) => r.seat_ids ?? []))
      );
      return NextResponse.json({ source: "postgresql", bookedSeats });
    } catch {
      // Graceful fallback
    }
  }

  return NextResponse.json({
    source: "local_fallback",
    bookedSeats: ["S2", "S6"],
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const bookingRef = `GW-ARENA-${Math.floor(1000 + Math.random() * 9000)}`;
    const pool = getDbPool();

    if (pool) {
      try {
        const client = await pool.connect();
        try {
          await client.query("BEGIN");

          // Prevent double-booking for overlapping seats on the same zone/date/slot
          const { rows: conflicts } = await client.query<{ id: string }>(
            `
            SELECT id
            FROM public.bookings
            WHERE zone = $1
              AND booking_date = $2::date
              AND start_time = $3
              AND status IN ('pending', 'confirmed', 'checked_in')
              AND seat_ids && $4::text[]
            FOR UPDATE
            `,
            [data.zone, data.date, data.timeSlot, data.seatIds]
          );

          if (conflicts.length > 0) {
            await client.query("ROLLBACK");
            return NextResponse.json(
              {
                error:
                  "One or more selected seats are already booked for this time slot.",
              },
              { status: 409 }
            );
          }

          await client.query(
            `
            INSERT INTO public.bookings (
              booking_ref, zone, booking_date, start_time, duration,
              seat_count, seat_ids, total_inr, customer_name,
              customer_phone, payment_method, status
            )
            VALUES ($1, $2, $3::date, $4, $5, $6, $7::text[], $8, $9, $10, $11, $12)
            `,
            [
              bookingRef,
              data.zone,
              data.date,
              data.timeSlot,
              data.duration,
              data.seatCount,
              data.seatIds,
              data.totalInr,
              data.customerName,
              data.customerPhone,
              data.paymentMethod,
              data.paymentMethod === "venue" ? "confirmed" : "pending",
            ]
          );

          await client.query("COMMIT");

          return NextResponse.json(
            { bookingRef, source: "postgresql", status: "confirmed" },
            { status: 201 }
          );
        } catch (err) {
          await client.query("ROLLBACK");
          throw err;
        } finally {
          client.release();
        }
      } catch {
        // Graceful fallback if local PostgreSQL server is not running yet
      }
    }

    return NextResponse.json(
      { bookingRef, source: "local_fallback", status: "confirmed" },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
