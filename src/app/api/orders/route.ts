import { NextResponse } from "next/server";
import { storeOrderSchema } from "@/lib/validation";
import { getDbPool } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = storeOrderSchema.safeParse(body);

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
    const orderRef = `GW-ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const pool = getDbPool();

    if (pool) {
      try {
        await pool.query(
          `
          INSERT INTO public.orders (
            order_ref, items, pincode, total_inr,
            customer_name, customer_phone, payment_status
          )
          VALUES ($1, $2::jsonb, $3, $4, $5, $6, 'pending')
          `,
          [
            orderRef,
            JSON.stringify(data.items),
            data.pincode,
            data.totalInr,
            data.customerName,
            data.customerPhone,
          ]
        );

        return NextResponse.json(
          { orderRef, source: "postgresql" },
          { status: 201 }
        );
      } catch {
        // Graceful fallback if local PostgreSQL server is not running yet
      }
    }

    return NextResponse.json(
      { orderRef, source: "local_fallback" },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
