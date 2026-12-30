"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth/admin";
import { imageError } from "@/lib/home/sections";
import { parseProfile, profileError } from "@/lib/plants/finder";
import { slugify } from "@/lib/slug";
import { MAX_IMAGE_BYTES } from "@/lib/image/limits";
import { MAX_OPTIONS, MAX_VARIANTS, variantLabel, type ProductOption } from "@/lib/shop/variants";

export type FormState = { error?: string } | undefined;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const json = (f: FormData, k: string): unknown => {
  try {
    return JSON.parse(String(f.get(k) ?? "null"));
  } catch {
    return null;
  }
};

function refresh() {
  updateTag("catalog");
  revalidatePath("/admin", "layout");
}

type VariantInput = {
  id: string;
  label: string;
  values: string[];
  price: number;
  salePrice: number | null;
  stock: number | null;
  image: string;
  active: boolean;
};

const MAX_INT = 2_000_000_000;
/** "" → null; "18.500" → 18500; cualquier otra cosa → NaN. */
const int = (x: unknown): number | null => {
  const s = String(x ?? "").replace(/[.\s$]/g, "");
  if (!s) return null;
  return /^\d+$/.test(s) && Number(s) <= MAX_INT ? Number(s) : NaN;
};

function parseVariants(f: FormData): { error: string } | { options: ProductOption[]; variants: VariantInput[] } {
  const rawOptions = json(f, "options");
  const rawVariants = json(f, "variants");
  if (!Array.isArray(rawOptions) || !Array.isArray(rawVariants)) return { error: "No se pudieron leer las variantes. Recargá la página." };

  const options: ProductOption[] = rawOptions.map((o) => ({
    name: String(o?.name ?? "").trim(),
    values: (Array.isArray(o?.values) ? o.values : []).map((v: unknown) => String(v).trim()),
  }));
  if (options.length > MAX_OPTIONS) return { error: `Como máximo ${MAX_OPTIONS} opciones por producto.` };
  for (const o of options) {
    if (!o.name) return { error: "Poné un nombre a cada opción (por ejemplo: «Tamaño»)." };
    if (o.values.length === 0 || o.values.some((v) => !v)) return { error: `Completá los valores de «${o.name}».` };
    if (new Set(o.values).size !== o.values.length) return { error: `«${o.name}» tiene valores repetidos.` };
  }
  if (new Set(options.map((o) => o.name.toLowerCase())).size !== options.length) return { error: "Hay dos opciones con el mismo nombre." };
  if (rawVariants.length > MAX_VARIANTS) return { error: `Como máximo ${MAX_VARIANTS} combinaciones por producto.` };

  const variants: VariantInput[] = [];
  const usedIds = new Set<string>();
  const usedLabels = new Set<string>();
  for (const r of rawVariants) {
    const values: string[] = (Array.isArray(r?.values) ? r.values : []).map((v: unknown) => String(v).trim());
    if (values.length !== options.length || !options.every((o, i) => o.values.includes(values[i]))) {
      return { error: "Las combinaciones no coinciden con las opciones. Recargá la página." };
    }
    const label = variantLabel(values);
    if (usedLabels.has(label)) return { error: `La combinación «${label}» está repetida.` };
    usedLabels.add(label);

    const active = r.active !== false;
    const price = int(r.price) ?? (active ? NaN : 0);
    const salePrice = int(r.salePrice);
    const stock = int(r.stock);
    if (Number.isNaN(price) || (active && price <= 0)) return { error: `Ingresá un precio válido para «${label}».` };
    if (salePrice !== null && (Number.isNaN(salePrice) || salePrice <= 0 || salePrice >= price)) {
      return { error: `El precio de oferta de «${label}» tiene que ser menor al precio.` };
    }
    if (Number.isNaN(stock)) return { error: `Ingresá un stock válido para «${label}», o dejalo vacío para no controlarlo.` };
    const image = String(r.image ?? "").trim();
    if (image && imageError(image, label)) return { error: imageError(image, label)! };

    // El id se conserva entre ediciones: los carritos guardados lo usan.
    const base = String(r.id ?? "").trim() || slugify(label) || "v";
    let id = base;
    for (let n = 2; usedIds.has(id); n++) id = `${base}-${n}`;
    usedIds.add(id);
    variants.push({ id, label, values, price, salePrice, stock, image, active });
  }
  if (!variants.some((v) => v.active)) return { error: "Tiene que haber al menos una variante a la venta, con precio." };
  return { options, variants };
}

export async function saveProduct(
  mode: "create" | "edit",
  originalSlug: string | null,
  _prev: FormState,
  f: FormData,
): Promise<FormState> {
  await requireStaff();

  const name = str(f, "name");
  const category = str(f, "category");
  if (name.length < 2) return { error: "Ingresá el nombre del producto." };
  if (!category) return { error: "Elegí una categoría." };

  const slug = mode === "edit" ? originalSlug! : slugify(str(f, "slug") || name);
  if (!slug) return { error: "No se pudo generar una dirección (slug) para el producto." };

  const parsed = parseVariants(f);
  if ("error" in parsed) return parsed;
  const { options, variants } = parsed;

  const strings = (k: string) => {
    const raw = json(f, k);
    return Array.isArray(raw) ? [...new Set(raw.filter((x): x is string => typeof x === "string" && !!x))] : [];
  };
  const images = strings("images");
  if (images.length === 0) return { error: "Agregá al menos una foto." };
  const badImage = images.map((u, i) => imageError(u, `Foto ${i + 1}`)).find(Boolean);
  if (badImage) return { error: badImage };
  const addons = strings("addons").filter((s) => s !== slug);

  const rawProfile = json(f, "profile");
  const badProfile = profileError(rawProfile);
  if (badProfile) return { error: badProfile };
  const profile = parseProfile(rawProfile);

  const values = [
    slug, name, str(f, "latin") || null, category, str(f, "description"), str(f, "care") || null, images,
    f.get("active") === "on", JSON.stringify(options), addons,
    profile && JSON.stringify(profile),
  ];

  const client = await db.connect();
  try {
    await client.query("begin");
    if (mode === "create") {
      const exists = await client.query("select 1 from products where slug = $1", [slug]);
      if (exists.rowCount) {
        await client.query("rollback");
        return { error: `Ya existe un producto con la dirección «${slug}».` };
      }
      await client.query(
        `insert into products (slug,name,latin,category_id,description,care,images,active,options,addons,profile,sort)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,(select coalesce(max(sort),0)+1 from products))`,
        values,
      );
    } else {
      await client.query(
        // `popular` no se toca acá: lo maneja la sección Nuestras favoritas del Inicio.
        `update products set name=$2, latin=$3, category_id=$4, description=$5, care=$6, images=$7, active=$8, options=$9, addons=$10, profile=$11
         where slug=$1`,
        values,
      );
      await client.query("delete from variants where product_slug = $1", [slug]);
    }
    for (const [i, v] of variants.entries()) {
      await client.query(
        `insert into variants (id,product_slug,label,price,sort,option_values,sale_price,stock,image,active)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [v.id, slug, v.label, v.price, i, v.values, v.salePrice, v.stock, v.image, v.active],
      );
    }
    await client.query("commit");
  } catch (e) {
    await client.query("rollback");
    console.error("saveProduct falló", e);
    return { error: "No se pudo guardar. Probá de nuevo." };
  } finally {
    client.release();
  }

  refresh();
  redirect("/admin/productos");
}

export async function setProductActive(slug: string, active: boolean) {
  await requireStaff();
  await db.query("update products set active = $2 where slug = $1", [slug, active]);
  refresh();
}

/** Sube o baja un producto un lugar en el orden «Destacados» de la tienda. */
export async function moveProduct(slug: string, dir: -1 | 1) {
  await requireStaff();
  await db.query(
    `with o as (select slug, row_number() over (order by sort, created_at) * 2 as n from products)
     update products p set sort = r.n
     from (select slug, row_number() over (order by n + case when slug = $1 then $2::int * 3 else 0 end) as n from o) r
     where r.slug = p.slug`,
    [slug, dir === -1 ? -1 : 1],
  );
  refresh();
}

/** Copia un producto (oculto, para revisarlo antes de publicarlo) y abre la copia. */
export async function duplicateProduct(slug: string) {
  await requireStaff();
  const { rows } = await db.query<{ slug: string }>("select slug from products where slug like $1 || '-copia%'", [slug]);
  const taken = new Set(rows.map((r) => r.slug));
  let copy = `${slug}-copia`;
  for (let n = 2; taken.has(copy); n++) copy = `${slug}-copia-${n}`;
  await db.query(
    `with p as (
       insert into products (slug,name,latin,category_id,description,care,images,active,options,addons,profile,sort)
       select $2, name || ' (copia)', latin, category_id, description, care, images, false, options, addons, profile, (select max(sort)+1 from products)
       from products where slug = $1 returning slug)
     insert into variants (id,product_slug,label,price,sort,option_values,sale_price,stock,image,active)
     select v.id, p.slug, v.label, v.price, v.sort, v.option_values, v.sale_price, v.stock, v.image, v.active
     from variants v, p where v.product_slug = $1`,
    [slug, copy],
  );
  refresh();
  redirect(`/admin/productos/${copy}`);
}

export async function deleteProduct(slug: string) {
  await requireStaff();
  await db.query("delete from products where slug = $1", [slug]);
  refresh();
}

/** Recibe la foto ya convertida a WebP por el navegador (lib/image/compress.ts) y guarda solo esa versión. */
export async function uploadImage(f: FormData): Promise<{ url?: string; error?: string }> {
  await requireStaff();
  const file = f.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Elegí una imagen." };
  if (file.size > MAX_IMAGE_BYTES) return { error: "No se pudo achicar lo suficiente la imagen. Probá con otra." };
  const data = Buffer.from(await file.arrayBuffer());
  // Firma de un WebP: "RIFF" + tamaño + "WEBP".
  if (data.toString("latin1", 0, 4) !== "RIFF" || data.toString("latin1", 8, 12) !== "WEBP") {
    return { error: "No se pudo procesar la imagen. Recargá la página y probá de nuevo." };
  }
  const { rows } = await db.query<{ id: string }>(
    "insert into images (content_type, data) values ('image/webp', $1) returning id",
    [data],
  );
  return { url: `/img/${rows[0].id}` };
}
