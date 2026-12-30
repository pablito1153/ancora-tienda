import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { isSectionId, parseSection, sortSections, SECTIONS, type SectionDataMap, type SectionId, type SectionState } from "./sections";

type Row = { id: string; sort: number; visible: boolean; data: unknown };

async function readSections(): Promise<SectionState[]> {
  const { rows } = await db.query<Row>("select id, sort, visible, data from home_sections");
  const parsed = rows
    .filter((r) => isSectionId(r.id))
    .map((r) => ({ id: r.id, sort: r.sort, visible: r.visible, data: parseSection(r.id as SectionId, r.data) }) as SectionState);
  return sortSections(parsed);
}

/** Secciones del inicio para la tienda. Cacheadas; se invalidan con updateTag("home") desde el panel. */
export const getHomeSections = unstable_cache(readSections, ["home-v3"], { tags: ["home"] });

/** Igual que getHomeSections, sin caché: para el panel. */
export const getHomeSectionsAdmin = readSections;

export async function saveSectionData<K extends SectionId>(id: K, data: SectionDataMap[K]): Promise<void> {
  await db.query(
    `insert into home_sections (id, sort, data) values ($1, 100, $2)
     on conflict (id) do update set data = excluded.data, updated_at = now()`,
    [id, JSON.stringify(data)],
  );
}

export async function setSectionVisible(id: SectionId, visible: boolean): Promise<void> {
  if (!SECTIONS[id].movable) return;
  await db.query(
    `insert into home_sections (id, sort, visible, data) values ($1, 100, $2, $3)
     on conflict (id) do update set visible = excluded.visible, updated_at = now()`,
    [id, visible, JSON.stringify(SECTIONS[id].defaults)],
  );
}

export async function saveSectionOrder(rows: SectionState[]): Promise<void> {
  const client = await db.connect();
  try {
    await client.query("begin");
    for (const r of rows) {
      await client.query(
        `insert into home_sections (id, sort, visible, data) values ($1, $2, $3, $4)
         on conflict (id) do update set sort = excluded.sort, updated_at = now()`,
        [r.id, r.sort, r.visible, JSON.stringify(r.data)],
      );
    }
    await client.query("commit");
  } catch (e) {
    await client.query("rollback");
    throw e;
  } finally {
    client.release();
  }
}

/** Orden y foto de cada categoría (valen para todo el sitio, no solo el inicio). */
export async function saveCategoryLayout(items: { id: string; image: string }[]): Promise<void> {
  const client = await db.connect();
  try {
    await client.query("begin");
    for (const [i, c] of items.entries()) {
      await client.query("update categories set sort = $2, image = $3 where id = $1", [c.id, i, c.image]);
    }
    await client.query("commit");
  } catch (e) {
    await client.query("rollback");
    throw e;
  } finally {
    client.release();
  }
}

/** `products.popular` sigue a la lista de favoritas: la ficha de producto lo usa para completar relacionados. */
export async function syncFavorites(slugs: string[]): Promise<void> {
  await db.query("update products set popular = (slug = any($1::text[]))", [slugs]);
}
