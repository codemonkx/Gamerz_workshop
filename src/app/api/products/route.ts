import { NextResponse } from "next/server";
import { getDbPool } from "@/lib/db";
import { STORE_PRODUCTS } from "@/lib/storeCatalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const brand = searchParams.get("brand");
  const q = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const inStockOnly = searchParams.get("inStock") === "true";

  const pool = getDbPool();

  if (pool) {
    try {
      const conditions: string[] = ["is_active = true"];
      const values: Array<string | boolean> = [];

      if (category && category !== "All") {
        values.push(category);
        conditions.push(`category = $${values.length}`);
      }
      if (brand && brand !== "All") {
        values.push(brand);
        conditions.push(`brand = $${values.length}`);
      }
      if (inStockOnly) {
        conditions.push(`in_stock = true`);
      }
      if (q) {
        values.push(`%${q}%`);
        conditions.push(
          `(LOWER(title) LIKE $${values.length} OR LOWER(brand) LIKE $${values.length} OR LOWER(spec) LIKE $${values.length})`
        );
      }

      const whereClause =
        conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

      const { rows } = await pool.query(
        `
        SELECT id, title, brand, category, spec, price_inr AS "priceInr",
               stock_count AS "stockCount", in_stock AS "inStock",
               image_url AS "image", badge
        FROM public.products
        ${whereClause}
        ORDER BY created_at ASC
        `,
        values
      );

      return NextResponse.json({
        source: "postgresql",
        products: rows,
      });
    } catch {
      // Fall through to local mock data if PostgreSQL is unreachable
    }
  }

  const filtered = STORE_PRODUCTS.filter((p) => {
    if (category && category !== "All" && p.category !== category) return false;
    if (brand && brand !== "All" && p.brand !== brand) return false;
    if (inStockOnly && !p.inStock) return false;
    if (q) {
      const hay = `${p.title} ${p.brand} ${p.category} ${p.spec}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json({
    source: "local_fallback",
    products: filtered,
  });
}
