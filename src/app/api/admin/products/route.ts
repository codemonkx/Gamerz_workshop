import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/adminAuth";
import { getDbPool } from "@/lib/db";
import { STORE_PRODUCTS } from "@/lib/storeCatalog";
import { adminProductSchema } from "@/lib/validation";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const pool = getDbPool();
  if (pool) {
    try {
      const { rows } = await pool.query(
        `
        SELECT id, title, brand, category, spec,
               COALESCE(description, '') AS description,
               price_inr AS "priceInr",
               stock_count AS "stockCount",
               in_stock AS "inStock",
               is_active AS "isActive",
               image_url AS "imageUrl",
               badge
        FROM public.products
        ORDER BY created_at DESC, title ASC
        `
      );
      return NextResponse.json({ dbConnected: true, products: rows });
    } catch {
      // Fall back to static catalog when DB is offline
    }
  }

  return NextResponse.json({
    dbConnected: false,
    products: STORE_PRODUCTS.map((p) => ({
      id: p.id,
      title: p.title,
      brand: p.brand,
      category: p.category,
      spec: p.spec,
      description: "",
      priceInr: p.priceInr,
      stockCount: p.inStock ? 5 : 0,
      inStock: p.inStock,
      isActive: true,
      imageUrl: p.image,
      badge: p.badge ?? null,
    })),
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = adminProductSchema.safeParse(body);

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
    const pool = getDbPool();
    if (!pool) {
      return NextResponse.json(
        { error: "PostgreSQL is not connected. Configure DATABASE_URL in .env.local." },
        { status: 503 }
      );
    }

    const slug = `${data.brand.toLowerCase()}-${data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

    const { rows } = await pool.query(
      `
      INSERT INTO public.products (
        id, title, brand, category, spec, description,
        price_inr, stock_count, is_active, image_url, badge
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING id, title, brand, category, spec,
                COALESCE(description, '') AS description,
                price_inr AS "priceInr",
                stock_count AS "stockCount",
                in_stock AS "inStock",
                is_active AS "isActive",
                image_url AS "imageUrl",
                badge
      `,
      [
        slug,
        data.title,
        data.brand,
        data.category,
        data.spec,
        data.description ?? "",
        data.priceInr,
        data.stockCount,
        data.isActive,
        data.imageUrl,
        data.badge ?? null,
      ]
    );

    revalidatePath("/store");
    return NextResponse.json({ product: rows[0] }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}
