import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/adminAuth";
import { getDbPool } from "@/lib/db";
import { adminWalkInBookingSchema } from "@/lib/validation";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const pool = getDbPool();
  if (pool) {
    try {
      const { rows } = await pool.query(
        `
        SELECT id, booking_ref AS "bookingRef", zone,
               TO_CHAR(booking_date, 'YYYY-MM-DD') AS "bookingDate",
               start_time AS "startTime", duration,
               seat_count AS "seatCount", seat_ids AS "seatIds",
               total_inr AS "totalInr",
               customer_name AS "customerName",
               customer_phone AS "customerPhone",
               payment_method AS "paymentMethod",
               status,
               created_at AS "createdAt"
        FROM public.bookings
        ORDER BY booking_date DESC, created_at DESC
        `
      );
      return NextResponse.json({ dbConnected: true, bookings: rows });
    } catch {
      // Fall back cleanly if Postgres is offline
    }
  }

  return NextResponse.json({ dbConnected: false, bookings: [] });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json(
      { error: "PostgreSQL is not connected." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = adminWalkInBookingSchema.safeParse(body);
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
    const bookingRef = `GW-WALKIN-${Math.floor(1000 + Math.random() * 9000)}`;

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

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
          { error: "Selected seats are already occupied for this slot." },
          { status: 409 }
        );
      }

      const { rows } = await client.query(
        `
        INSERT INTO public.bookings (
          booking_ref, zone, booking_date, start_time, duration,
          seat_count, seat_ids, total_inr, customer_name,
          customer_phone, payment_method, status
        )
        VALUES ($1, $2, $3::date, $4, $5, $6, $7::text[], $8, $9, $10, $11, 'checked_in')
        RETURNING id, booking_ref AS "bookingRef", zone,
                  TO_CHAR(booking_date, 'YYYY-MM-DD') AS "bookingDate",
                  start_time AS "startTime", duration,
                  seat_count AS "seatCount", seat_ids AS "seatIds",
                  total_inr AS "totalInr",
                  customer_name AS "customerName",
                  customer_phone AS "customerPhone",
                  payment_method AS "paymentMethod",
                  status,
                  created_at AS "createdAt"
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
        ]
      );

      await client.query("COMMIT");
      return NextResponse.json({ booking: rows[0] }, { status: 201 });
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  } catch {
    return NextResponse.json(
      { error: "Failed to create walk-in booking." },
      { status: 500 }
    );
  }
}
