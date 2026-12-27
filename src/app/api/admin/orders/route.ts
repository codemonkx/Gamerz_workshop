import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/adminAuth";
import { getDbPool } from "@/lib/db";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const pool = getDbPool();
  if (pool) {
    try {
      const { rows } = await pool.query(
        `
        SELECT id, order_ref AS "orderRef", items, pincode,
               total_inr AS "totalInr",
               customer_name AS "customerName",
               customer_phone AS "customerPhone",
               payment_status AS "paymentStatus",
               COALESCE(order_status, 'pending') AS "orderStatus",
               created_at AS "createdAt"
        FROM public.orders
        ORDER BY created_at DESC
        `
      );
      return NextResponse.json({ dbConnected: true, orders: rows });
    } catch {
      // Fall back cleanly if Postgres is offline
    }
  }

  return NextResponse.json({ dbConnected: false, orders: [] });
}
