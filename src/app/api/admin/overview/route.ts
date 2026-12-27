import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/adminAuth";
import { getDbPool } from "@/lib/db";
import { STORE_PRODUCTS } from "@/lib/storeCatalog";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const pool = getDbPool();
  if (pool) {
    try {
      const [prodRes, lowStockRes, ordersRes, bookingsRes] = await Promise.all([
        pool.query<{ count: string }>(
          "SELECT COUNT(*)::text AS count FROM public.products"
        ),
        pool.query<{ count: string }>(
          "SELECT COUNT(*)::text AS count FROM public.products WHERE stock_count <= 2"
        ),
        pool.query<{ count: string }>(
          "SELECT COUNT(*)::text AS count FROM public.orders WHERE order_status = 'pending'"
        ),
        pool.query<{ count: string }>(
          "SELECT COUNT(*)::text AS count FROM public.bookings WHERE booking_date = CURRENT_DATE AND status IN ('pending', 'confirmed', 'checked_in')"
        ),
      ]);

      return NextResponse.json({
        dbConnected: true,
        totalProducts: Number(prodRes.rows[0]?.count ?? 0),
        lowStockCount: Number(lowStockRes.rows[0]?.count ?? 0),
        pendingOrders: Number(ordersRes.rows[0]?.count ?? 0),
        todaysBookings: Number(bookingsRes.rows[0]?.count ?? 0),
      });
    } catch {
      // Fallback when Postgres is offline
    }
  }

  return NextResponse.json({
    dbConnected: false,
    totalProducts: STORE_PRODUCTS.length,
    lowStockCount: STORE_PRODUCTS.filter((p) => !p.inStock).length,
    pendingOrders: 0,
    todaysBookings: 0,
  });
}
