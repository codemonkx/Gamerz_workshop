import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/adminAuth";
import { getDbPool } from "@/lib/db";
import { adminOrderStatusSchema } from "@/lib/validation";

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
    const parsed = adminOrderStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 }
      );
    }

    const { orderStatus, paymentStatus } = parsed.data;
    const fields = ["order_status = $1"];
    const values: string[] = [orderStatus];

    if (paymentStatus) {
      values.push(paymentStatus);
      fields.push(`payment_status = $${values.length}`);
    }
    values.push(id);

    const { rows } = await pool.query(
      `
      UPDATE public.orders
      SET ${fields.join(", ")}
      WHERE id = $${values.length}
      RETURNING id, order_ref AS "orderRef", items, pincode,
                total_inr AS "totalInr",
                customer_name AS "customerName",
                customer_phone AS "customerPhone",
                payment_status AS "paymentStatus",
                order_status AS "orderStatus",
                created_at AS "createdAt"
      `,
      values
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order: rows[0] });
  } catch {
    return NextResponse.json(
      { error: "Failed to update order." },
      { status: 500 }
    );
  }
}
