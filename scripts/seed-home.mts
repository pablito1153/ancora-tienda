// Uso: node --env-file=.env.local scripts/seed-home.mts
// Carga las secciones del inicio con el contenido actual del sitio. Es idempotente: lo que ya
// está guardado no se pisa.
import pg from "pg";
import { SECTIONS, SECTION_ORDER, MAX_FAVORITES } from "../src/lib/home/sections.ts";

// Fotos de categoría que antes estaban fijas en el código del inicio.
const CATEGORY_ART: Record<string, string> = {
  interior: "/categorias/interior.jpg",
  exterior: "/categorias/exterior.jpg",
  macetas: "/categorias/macetas.jpg",
  sustratos: "/categorias/sustratos.jpg",
  accesorios: "/categorias/accesorios.jpg",
};

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL });
await pool.query(`create table if not exists home_sections (
  id text primary key, sort int not null default 0, visible boolean not null default true,
  data jsonb not null default '{}', updated_at timestamptz not null default now())`);

const { rows: popular } = await pool.query<{ slug: string }>(
  "select slug from products where popular order by sort, created_at limit $1",
  [MAX_FAVORITES],
);

for (const [i, id] of SECTION_ORDER.entries()) {
  const data = id === "favoritas" ? { ...SECTIONS.favoritas.defaults, slugs: popular.map((p) => p.slug) } : SECTIONS[id].defaults;
  await pool.query("insert into home_sections (id, sort, data) values ($1, $2, $3) on conflict (id) do nothing", [id, i, data]);
}

// Solo si la categoría todavía tiene la foto vieja (no una elegida desde el panel).
for (const [id, image] of Object.entries(CATEGORY_ART)) {
  await pool.query("update categories set image = $2 where id = $1 and image not like '/img/%'", [id, image]);
}

const { rows } = await pool.query("select id, sort, visible, data->'slugs' as slugs from home_sections order by sort");
console.table(rows);
await pool.end();
