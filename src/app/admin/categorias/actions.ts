"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { requireStaff } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { imageError } from "@/lib/home/sections";
import { slugify } from "@/lib/slug";
import type { FormState } from "../actions";

function refresh() {
  updateTag("catalog");
  revalidatePath("/admin", "layout");
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function saveCategory(id: string | null, _prev: FormState, f: FormData): Promise<FormState> {
  await requireStaff();
  const name = str(f, "name");
  const description = str(f, "description");
  const image = str(f, "image");
  const parent = str(f, "parent") || null;
  const visible = f.get("visible") === "on";
  if (name.length < 2) return { error: "Ingresá el nombre de la categoría." };
  if (name.length > 40) return { error: "El nombre es demasiado largo (máximo 40 caracteres)." };
  if (description.length > 160) return { error: "La descripción es demasiado larga (máximo 160 caracteres)." };
  // Las principales se ven con foto en el inicio; en las subcategorías es opcional.
  if (image || !parent) {
    const bad = imageError(image, "Foto");
    if (bad) return { error: bad };
  }

  let slug = id;
  try {
    if (parent) {
      if (parent === id) return { error: "Una categoría no puede estar dentro de sí misma." };
      const { rows } = await db.query<{ parent_id: string | null }>("select parent_id from categories where id = $1", [parent]);
      if (!rows[0] || rows[0].parent_id) return { error: "Elegí una categoría principal." };
      if (id) {
        const kids = await db.query("select 1 from categories where parent_id = $1 limit 1", [id]);
        if (kids.rowCount) return { error: "Esta categoría tiene subcategorías: movelas antes de ponerla dentro de otra." };
      }
    }
    if (id) {
      await db.query("update categories set name=$2, description=$3, image=$4, parent_id=$5, visible=$6 where id=$1", [
        id, name, description, image, parent, visible,
      ]);
    } else {
      slug = slugify(name);
      if (!slug || slug === "all") return { error: "Elegí otro nombre para la categoría." };
      const { rowCount } = await db.query(
        `insert into categories (id,name,description,image,parent_id,visible,sort)
         values ($1,$2,$3,$4,$5,$6,(select coalesce(max(sort),0)+1 from categories)) on conflict (id) do nothing`,
        [slug, name, description, image, parent, visible],
      );
      if (!rowCount) return { error: "Ya existe una categoría con ese nombre." };
    }
  } catch (e) {
    console.error("saveCategory falló", e);
    return { error: "No se pudo guardar. Probá de nuevo." };
  }
  refresh();
  redirect("/admin/categorias");
}

export async function setCategoryVisible(id: string, visible: boolean) {
  await requireStaff();
  await db.query("update categories set visible = $2 where id = $1", [id, visible]);
  refresh();
}

/** Mueve una categoría entre sus hermanas (las principales, o las de la misma madre). */
export async function moveCategory(id: string, dir: -1 | 1) {
  await requireStaff();
  await db.query(
    `with o as (
       select id, row_number() over (order by sort, name) * 2 as n from categories
       where parent_id is not distinct from (select parent_id from categories where id = $1))
     update categories c set sort = r.n
     from (select id, row_number() over (order by n + case when id = $1 then $2::int * 3 else 0 end) as n from o) r
     where r.id = c.id`,
    [id, dir === -1 ? -1 : 1],
  );
  refresh();
}

export async function deleteCategory(id: string): Promise<{ error?: string }> {
  await requireStaff();
  const { rows } = await db.query<{ products: number; kids: number }>(
    `select (select count(*)::int from products where category_id = $1) as products,
            (select count(*)::int from categories where parent_id = $1) as kids`,
    [id],
  );
  const { products, kids } = rows[0];
  if (kids) return { error: "Tiene subcategorías. Eliminalas o movelas primero." };
  if (products) return { error: `Tiene ${products} ${products === 1 ? "producto" : "productos"}. Pasalos a otra categoría primero, o ocultala.` };
  try {
    await db.query("delete from categories where id = $1", [id]);
  } catch (e) {
    console.error("deleteCategory falló", e);
    return { error: "No se pudo eliminar. Probá de nuevo." };
  }
  refresh();
  return {};
}
