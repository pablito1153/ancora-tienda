"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { requireStaff } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { imageError, isSectionId, moveSection, parseSection, SECTIONS, type SectionId } from "@/lib/home/sections";
import {
  getHomeSectionsAdmin,
  saveCategoryLayout,
  saveSectionData,
  saveSectionOrder,
  setSectionVisible,
  syncFavorites,
} from "@/lib/home/store";

export type SectionFormState = { error?: string } | undefined;

function refresh() {
  updateTag("home");
  revalidatePath("/admin/inicio");
}

export async function toggleSection(id: SectionId, visible: boolean): Promise<void> {
  await requireStaff();
  if (!isSectionId(id)) return;
  await setSectionVisible(id, visible);
  refresh();
}

export async function moveSectionAction(id: SectionId, dir: -1 | 1): Promise<void> {
  await requireStaff();
  if (!isSectionId(id) || (dir !== -1 && dir !== 1)) return;
  await saveSectionOrder(moveSection(await getHomeSectionsAdmin(), id, dir));
  refresh();
}

const json = (f: FormData, k: string): unknown => {
  try {
    return JSON.parse(String(f.get(k) ?? "null"));
  } catch {
    return null;
  }
};

async function productSlugs(): Promise<Set<string>> {
  const { rows } = await db.query<{ slug: string }>("select slug from products");
  return new Set(rows.map((r) => r.slug));
}

/** Guarda el contenido de una sección. El formulario manda todo como JSON en `data`. */
export async function saveSection(id: SectionId, _prev: SectionFormState, f: FormData): Promise<SectionFormState> {
  await requireStaff();
  if (!isSectionId(id)) return { error: "Sección desconocida." };

  const data = parseSection(id, json(f, "data"));
  const invalid = (SECTIONS[id].validate as (d: typeof data) => string | null)(data);
  if (invalid) return { error: invalid };

  try {
    if (id === "hero" && "arches" in data) {
      const slugs = await productSlugs();
      const bad = data.arches.findIndex((a) => !slugs.has(a.productSlug));
      if (bad >= 0) return { error: `Elegí a qué producto lleva el arco ${bad + 1}.` };
    }
    if (id === "favoritas" && "slugs" in data) {
      const slugs = await productSlugs();
      data.slugs = [...new Set(data.slugs)].filter((s) => slugs.has(s));
      if (data.slugs.length === 0) return { error: "Elegí al menos un producto." };
      await syncFavorites(data.slugs);
      updateTag("catalog");
    }
    if (id === "categorias") {
      const raw = json(f, "categories");
      const items = Array.isArray(raw)
        ? raw.filter((c): c is { id: string; image: string } => typeof c?.id === "string" && typeof c?.image === "string")
        : [];
      const { rows } = await db.query<{ id: string; name: string }>("select id, name from categories where parent_id is null");
      const names = new Map(rows.map((r) => [r.id, r.name]));
      const existing = new Set(names.keys());
      if (items.length !== existing.size || new Set(items.map((c) => c.id)).size !== existing.size || !items.every((c) => existing.has(c.id))) {
        return { error: "Las categorías cambiaron mientras editabas. Recargá la página y probá de nuevo." };
      }
      const badImage = items.map((c) => imageError(c.image, names.get(c.id) ?? c.id)).find(Boolean);
      if (badImage) return { error: badImage };
      await saveCategoryLayout(items);
      updateTag("catalog");
    }
    await saveSectionData(id, data);
  } catch (e) {
    console.error("saveSection falló", e);
    return { error: "No se pudo guardar. Probá de nuevo." };
  }

  refresh();
  redirect("/admin/inicio");
}
