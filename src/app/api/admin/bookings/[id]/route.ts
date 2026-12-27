import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/adminAuth";
import { getDbPool } from "@/lib/db";
import { adminBookingStatusSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const pool = getDbPool();
  if (!pool) {
    return NextResponse.json(
      { error: "PostgreSQL is not connected." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = adminBookingStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid booking status." },
        { status: 400 }
      );
    }

    const { rows } = await pool.query(
      `
      UPDATE public.bookings
      SET status = $1
      WHERE id = $2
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
      [parsed.data.status, id]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    return NextResponse.json({ booking: rows[0] });
  } catch {
    return NextResponse.json(
      { error: "Failed to update booking." },
      { status: 500 }
    );
  }
}
