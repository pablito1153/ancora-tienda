/**
 * Opciones y variantes. Un producto tiene hasta MAX_OPTIONS opciones (Tamaño, Maceta…) y una
 * variante por combinación. Archivo puro para que `node --test` lo corra sin configuración.
 */
export type ProductOption = { name: string; values: string[] };

export const MAX_OPTIONS = 3;
export const MAX_VARIANTS = 100;
/** Etiqueta de la variante de un producto sin opciones. */
export const SINGLE_LABEL = "Único";

type Priced = { price: number; salePrice?: number | null };
type Stocked = { stock?: number | null };

export const isOnSale = (v: Priced) => typeof v.salePrice === "number" && v.salePrice > 0 && v.salePrice < v.price;
export const finalPrice = (v: Priced) => (isOnSale(v) ? v.salePrice! : v.price);
export const isAvailable = (v: Stocked) => v.stock == null || v.stock > 0;
/** Cuántas unidades se pueden pedir. */
export const maxQty = (v: Stocked) => (v.stock == null ? 99 : Math.min(99, Math.max(0, v.stock)));

/** La que anuncia la tarjeta («desde») y abre la ficha: la más barata con stock, o la más barata si está agotado. */
export function cheapestVariant<V extends Priced & Stocked>(variants: V[]): V {
  const available = variants.filter(isAvailable);
  return (available.length ? available : variants).reduce((min, v) => (finalPrice(v) < finalPrice(min) ? v : min));
}

/** Todas las combinaciones, en orden. Sin opciones: una sola combinación vacía. */
export const combinations = (options: ProductOption[]): string[][] =>
  options.reduce<string[][]>((acc, o) => acc.flatMap((c) => o.values.map((v) => [...c, v])), [[]]);

export const variantLabel = (values: string[]) => values.join(" · ") || SINGLE_LABEL;

/**
 * Los productos cargados antes de que existieran las opciones solo tienen etiquetas: se leen
 * como una opción «Tamaño». También cubre datos guardados a medias.
 */
export function normalizeOptions<V extends { label: string; values?: string[] }>(
  options: ProductOption[],
  variants: V[],
): { options: ProductOption[]; variants: (V & { values: string[] })[] } {
  const consistent = variants.every(
    (v) => (v.values?.length ?? 0) === options.length && options.every((o, i) => o.values.includes(v.values![i])),
  );
  const single = variants.length === 1 && variants[0].label === SINGLE_LABEL;
  if (consistent && (options.length > 0 || single || variants.length === 0)) {
    return { options, variants: variants.map((v) => ({ ...v, values: v.values ?? [] })) };
  }
  if (single) return { options: [], variants: variants.map((v) => ({ ...v, values: [] })) };
  return {
    options: [{ name: "Tamaño", values: [...new Set(variants.map((v) => v.label))] }],
    variants: variants.map((v) => ({ ...v, values: [v.label] })),
  };
}

/**
 * Al tocar un valor en la ficha: la variante que lo tiene y más se parece a la elegida.
 * Prefiere las que tienen stock; undefined si ninguna variante tiene ese valor.
 */
export function pickVariant<V extends { values?: string[]; stock?: number | null }>(
  variants: V[],
  current: string[],
  index: number,
  value: string,
): V | undefined {
  const score = (v: V) =>
    (isAvailable(v) ? 0.5 : 0) + (v.values ?? []).filter((x, i) => i !== index && x === current[i]).length;
  return variants
    .filter((v) => v.values?.[index] === value)
    .reduce<V | undefined>((best, v) => (!best || score(v) > score(best) ? v : best), undefined);
}
