import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "./db";
import type { Category, Product, Variant } from "@/data/products";
import { parseProfile } from "./plants/finder";
import { normalizeOptions, type ProductOption } from "./shop/variants";

export type Catalog = { categories: Category[]; products: Product[] };
export type AdminProduct = Product & { active: boolean; options: ProductOption[] };

type Row = {
  slug: string;
  name: string;
  latin: string | null;
  category_id: string;
  description: string;
  care: string | null;
  images: string[];
  popular: boolean;
  active: boolean;
  options: ProductOption[];
  addons: string[];
  profile: unknown;
  variants: Variant[];
};

const productsSql = `
  select p.slug, p.name, p.latin, p.category_id, p.description, p.care, p.images, p.popular, p.active, p.options, p.addons, p.profile,
    coalesce(json_agg(json_build_object('id', v.id, 'label', v.label, 'price', v.price, 'salePrice', v.sale_price,
        'stock', v.stock, 'image', v.image, 'values', v.option_values, 'active', v.active) order by v.sort)
      filter (where v.id is not null), '[]') as variants
  from products p
  left join variants v on v.product_slug = p.slug
  group by p.slug
  order by p.sort, p.created_at`;

const toProduct = (r: Row): AdminProduct => ({
  slug: r.slug,
  name: r.name,
  latin: r.latin ?? undefined,
  category: r.category_id,
  description: r.description,
  care: r.care ?? undefined,
  images: r.images,
  addons: r.addons,
  popular: r.popular,
  active: r.active,
  profile: parseProfile(r.profile),
  ...normalizeOptions(r.options, r.variants),
});

/** Todas las categorías, incluidas las ocultas. */
export async function fetchCategories(): Promise<Category[]> {
  const { rows } = await db.query<Category>(
    "select id, name, description, image, parent_id as parent, visible from categories order by sort, name",
  );
  return rows;
}

/**
 * Catálogo público: sin productos ni variantes ocultos, y sin las categorías ocultas (que
 * esconden también sus subcategorías y sus productos). Se invalida con updateTag("catalog").
 */
export const getCatalog = unstable_cache(
  async (): Promise<Catalog> => {
    const [all, { rows }] = await Promise.all([fetchCategories(), db.query<Row>(productsSql)]);
    const hidden = new Set(all.filter((c) => !c.visible).map((c) => c.id));
    const categories = all.filter((c) => !hidden.has(c.id) && !(c.parent && hidden.has(c.parent)));
    const shown = new Set(categories.map((c) => c.id));
    const products = rows
      .filter((r) => r.active && shown.has(r.category_id))
      .map(toProduct)
      .map((p) => ({ ...p, variants: p.variants.filter((v) => v.active !== false) }))
      .filter((p) => p.variants.length > 0);
    return { categories, products };
  },
  ["catalog-v5"],
  { tags: ["catalog"] },
);

/** Todos los productos, incluidos los ocultos. Sin caché: es para el panel. */
export async function getAllProductsAdmin(): Promise<AdminProduct[]> {
  const { rows } = await db.query<Row>(productsSql);
  return rows.map(toProduct);
}
