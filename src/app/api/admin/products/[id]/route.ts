import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/adminAuth";
import { getDbPool } from "@/lib/db";
import { adminProductPatchSchema } from "@/lib/validation";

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
    const parsed = adminProductPatchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const fields: string[] = [];
    const values: Array<string | number | boolean | null> = [];

    const mapField = (
      col: string,
      val: string | number | boolean | null | undefined
    ) => {
      if (val !== undefined) {
        values.push(val);
        fields.push(`${col} = $${values.length}`);
      }
    };

    mapField("title", d.title);
    mapField("brand", d.brand);
    mapField("category", d.category);
    mapField("spec", d.spec);
    mapField("description", d.description);
    mapField("price_inr", d.priceInr);
    mapField("stock_count", d.stockCount);
    mapField("is_active", d.isActive);
    mapField("image_url", d.imageUrl);
    mapField("badge", d.badge);

    if (fields.length === 0) {
      return NextResponse.json(
        { error: "No fields provided to update." },
        { status: 400 }
      );
    }

    values.push(id);
    const { rows } = await pool.query(
      `
      UPDATE public.products
      SET ${fields.join(", ")}
      WHERE id = $${values.length}
      RETURNING id, title, brand, category, spec,
                COALESCE(description, '') AS description,
                price_inr AS "priceInr",
                stock_count AS "stockCount",
                in_stock AS "inStock",
                is_active AS "isActive",
                image_url AS "imageUrl",
                badge
      `,
      values
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    revalidatePath("/store");
    return NextResponse.json({ product: rows[0] });
  } catch {
    return NextResponse.json(
      { error: "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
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
    const { rowCount } = await pool.query(
      "DELETE FROM public.products WHERE id = $1",
      [id]
    );
    if (!rowCount) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    revalidatePath("/store");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete product." },
      { status: 500 }
    );
  }
}
