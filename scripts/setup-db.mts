// Uso: node --env-file=.env.local scripts/setup-db.mts
// Crea las tablas y siembra el catálogo inicial (solo si las tablas están vacías).
import { readFileSync } from "node:fs";
import pg from "pg";
import { categories, products } from "../src/data/products.ts";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL });
await pool.query(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));

const { rows } = await pool.query("select count(*)::int as n from products");
if (rows[0].n === 0) {
  const client = await pool.connect();
  try {
    await client.query("begin");
    for (const [i, c] of categories.entries()) {
      await client.query(
        "insert into categories (id,name,description,image,sort) values ($1,$2,$3,$4,$5) on conflict (id) do nothing",
        [c.id, c.name, c.description, c.image, i],
      );
    }
    for (const [i, p] of products.entries()) {
      await client.query(
        `insert into products (slug,name,latin,category_id,description,care,images,popular,sort)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [p.slug, p.name, p.latin ?? null, p.category, p.description, p.care ?? null, p.images, !!p.popular, i],
      );
      for (const [j, v] of p.variants.entries()) {
        await client.query("insert into variants (id,product_slug,label,price,sort) values ($1,$2,$3,$4,$5)", [
          v.id,
          p.slug,
          v.label,
          v.price,
          j,
        ]);
      }
    }
    await client.query("commit");
    console.log(`Sembrados ${categories.length} categorías y ${products.length} productos.`);
  } catch (e) {
    await client.query("rollback");
    throw e;
  } finally {
    client.release();
  }
} else {
  console.log(`Ya hay ${rows[0].n} productos; no se siembra.`);
}
const t = await pool.query("select table_name from information_schema.tables where table_schema='neon_auth'");
console.log("Tablas neon_auth:", t.rows.map((r) => r.table_name).join(", "));
await pool.end();
