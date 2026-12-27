import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { STORE_PRODUCTS } from "../src/lib/storeCatalog";

function loadLocalEnv() {
  for (const filename of [".env.local", ".env"]) {
    const filePath = path.resolve(process.cwd(), filename);
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, "utf8");
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eqIdx = line.indexOf("=");
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      const val = line.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

async function seed() {
  loadLocalEnv();

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error(
      "Error: DATABASE_URL is not set. Copy .env.example to .env.local and set your local Postgres credentials."
    );
    process.exit(1);
  }

  const pool = new Pool({ connectionString });

  try {
    console.log("Seeding GAMERZWORKSHOP products into local PostgreSQL...");

    for (const product of STORE_PRODUCTS) {
      const stockCount = product.inStock ? 5 : 0;
      await pool.query(
        `
        INSERT INTO public.products (
          id, title, brand, category, spec, price_inr, stock_count, image_url, badge
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (id) DO UPDATE SET
          title = EXCLUDED.title,
          brand = EXCLUDED.brand,
          category = EXCLUDED.category,
          spec = EXCLUDED.spec,
          price_inr = EXCLUDED.price_inr,
          stock_count = EXCLUDED.stock_count,
          image_url = EXCLUDED.image_url,
          badge = EXCLUDED.badge
        `,
        [
          product.id,
          product.title,
          product.brand,
          product.category,
          product.spec,
          product.priceInr,
          stockCount,
          product.image,
          product.badge ?? null,
        ]
      );
    }

    console.log(`Seeded ${STORE_PRODUCTS.length} products successfully.`);
  } finally {
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
