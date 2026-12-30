// Uso: node --env-file=.env.local scripts/migrate.mts
// Aplica scripts/schema.sql (idempotente) en una sola transacción, sin sembrar el catálogo.
import { readFileSync } from "node:fs";
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("begin");
  await client.query(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  await client.query("commit");
  console.log("Esquema al día.");
} catch (e) {
  await client.query("rollback");
  throw e;
} finally {
  await client.end();
}
