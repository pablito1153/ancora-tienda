/**
 * Registro de las secciones del inicio. Cada sección se define una sola vez acá: su nombre en
 * el panel, si se puede mover/ocultar, su contenido por defecto y sus reglas. Para sumar una
 * sección en otro sitio: agregarla al registro, crear su componente público y su formulario.
 *
 * Archivo puro (sin imports) para que `node --test` lo corra sin configuración.
 */

export type SectionId = "hero" | "categorias" | "recomendador" | "favoritas" | "vivero" | "banner";

export type Arch = { image: string; label: string; productSlug: string };
export type HeroData = {
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  background: string;
  arches: [Arch, Arch, Arch];
};
export type CategoriesData = { title: string; linkLabel: string };
export type FinderData = { title: string; text: string };
export type FavoritesData = { title: string; linkLabel: string; slugs: string[] };
export type AboutData = {
  title: string;
  paragraphs: [string, string];
  mainImage: string;
  mainAlt: string;
  smallImage: string;
  smallAlt: string;
};
export type BannerData = { title: string; text: string; cta: string; image: string };

export type SectionDataMap = {
  hero: HeroData;
  categorias: CategoriesData;
  recomendador: FinderData;
  favoritas: FavoritesData;
  vivero: AboutData;
  banner: BannerData;
};

export type SectionState<K extends SectionId = SectionId> = {
  [I in K]: { id: I; sort: number; visible: boolean; data: SectionDataMap[I] };
}[K];

export type SectionDef<K extends SectionId> = {
  id: K;
  label: string;
  /** false = siempre primera y siempre visible (el hero). */
  movable: boolean;
  defaults: SectionDataMap[K];
  /** Devuelve un mensaje para el panel, o null si está todo bien. */
  validate(d: SectionDataMap[K]): string | null;
};

export const LIMITS = { title: 90, short: 40, paragraph: 600 } as const;
export const MAX_FAVORITES = 8;

// ─── Validación ───
type Rule = [value: string, name: string, max: number, required?: boolean];
function checkTexts(rules: Rule[]): string | null {
  for (const [value, name, max, required = true] of rules) {
    if (required && !value.trim()) return `Completá «${name}».`;
    if (value.length > max) return `«${name}» es demasiado largo (máximo ${max} caracteres).`;
  }
  return null;
}
// Solo imágenes del sitio (subidas desde el panel o archivos propios): next/image no acepta otros
// dominios sin configurarlos, y una URL externa tiraría abajo el inicio entero.
export const imageError = (value: string, name: string) =>
  !value.trim()
    ? `Elegí una imagen para «${name}».`
    : !value.startsWith("/")
      ? `La imagen de «${name}» tiene que estar subida al sitio: usá el botón «Subir imagen».`
      : null;

// ─── Registro ───
export const SECTIONS: { [K in SectionId]: SectionDef<K> } = {
  hero: {
    id: "hero",
    label: "Portada",
    movable: false,
    defaults: {
      titleLine1: "Un poco de naturaleza,",
      titleLine2: "todos los días.",
      subtitle: "Plantas elegidas a mano, macetas de diseño y todo lo que necesitás para que tu casa respire.",
      primaryCta: "Explorar la tienda",
      secondaryCta: "Conocé el vivero",
      background: "/ambient/hero-wall.jpg",
      arches: [
        { image: "/ambient/plant-zamioculca.webp", label: "Zamioculca", productSlug: "zamioculca" },
        { image: "/ambient/plant-monstera.webp", label: "Monstera deliciosa", productSlug: "monstera-deliciosa" },
        { image: "/ambient/plant-ficus.webp", label: "Ficus lyrata", productSlug: "ficus-lyrata" },
      ],
    },
    validate: (d) =>
      checkTexts([
        [d.titleLine1, "Título, primera línea", LIMITS.short],
        [d.titleLine2, "Título, segunda línea", LIMITS.short],
        [d.subtitle, "Bajada", 160],
        [d.primaryCta, "Botón principal", LIMITS.short],
        [d.secondaryCta, "Link secundario", LIMITS.short],
      ]) ??
      imageError(d.background, "Fondo") ??
      d.arches.map((a, i) => imageError(a.image, `Arco ${i + 1}`) ?? checkTexts([[a.label, `Nombre del arco ${i + 1}`, LIMITS.short]])).find(Boolean) ??
      null,
  },
  categorias: {
    id: "categorias",
    label: "Explorá por categoría",
    movable: true,
    defaults: { title: "Explorá por categoría", linkLabel: "Ver toda la tienda" },
    validate: (d) =>
      checkTexts([
        [d.title, "Título", LIMITS.title],
        [d.linkLabel, "Texto del link", LIMITS.short],
      ]),
  },
  recomendador: {
    id: "recomendador",
    label: "Encontrá tu planta",
    movable: true,
    defaults: {
      title: "¿No sabés cuál *elegir*?",
      text: "Contanos cómo es el lugar y te recomendamos las plantas que mejor le van. Son cinco preguntas cortas.",
    },
    validate: (d) =>
      checkTexts([
        [d.title, "Título", LIMITS.title],
        [d.text, "Texto", 200, false],
      ]),
  },
  favoritas: {
    id: "favoritas",
    label: "Nuestras favoritas",
    movable: true,
    defaults: { title: "Nuestras favoritas", linkLabel: "Ver todo el catálogo", slugs: [] },
    validate: (d) =>
      checkTexts([
        [d.title, "Título", LIMITS.title],
        [d.linkLabel, "Texto del link", LIMITS.short],
      ]) ??
      (d.slugs.length === 0
        ? "Elegí al menos un producto."
        : d.slugs.length > MAX_FAVORITES
          ? `Elegí como máximo ${MAX_FAVORITES} productos.`
          : null),
  },
  vivero: {
    id: "vivero",
    label: "El vivero",
    movable: true,
    defaults: {
      title: "Un lugar donde las plantas *echan raíces*.",
      paragraphs: [
        "Ancora nació de una idea simple: que tener plantas sea fácil, lindo y para todos. Cultivamos, seleccionamos y acompañamos cada planta hasta que llega a su nuevo hogar.",
        "Pedí consejo por WhatsApp o armá tu pedido online y te lo llevamos a tu casa. Siempre con la misma dedicación de quien ama lo que hace.",
      ],
      mainImage: "/brand/vivero-terrario.jpg",
      mainAlt: "Armado de suculentas en maceta de barro, hecho en Ancora",
      smallImage: "/brand/vivero-echeveria.jpg",
      smallAlt: "Echeveria con gotas de rocío",
    },
    validate: (d) =>
      checkTexts([
        [d.title, "Título", LIMITS.title],
        [d.paragraphs[0], "Primer párrafo", LIMITS.paragraph],
        [d.paragraphs[1], "Segundo párrafo", LIMITS.paragraph, false],
        [d.mainAlt, "Descripción de la foto principal", 160, false],
        [d.smallAlt, "Descripción de la foto chica", 160, false],
      ]) ??
      imageError(d.mainImage, "Foto principal") ??
      imageError(d.smallImage, "Foto chica"),
  },
  banner: {
    id: "banner",
    label: "Banner final",
    movable: true,
    defaults: {
      title: "Elegí tus plantas, nosotros nos ocupamos del resto.",
      text: "Armá tu pedido en la tienda y lo coordinamos por WhatsApp.",
      cta: "Empezar a comprar",
      image: "/stock/1518531933037-91b2f5f229cc.jpg",
    },
    validate: (d) =>
      checkTexts([
        [d.title, "Título", LIMITS.title],
        [d.text, "Texto", 200, false],
        [d.cta, "Botón", LIMITS.short],
      ]) ?? imageError(d.image, "Foto de fondo"),
  },
};

export const SECTION_ORDER: SectionId[] = ["hero", "categorias", "recomendador", "favoritas", "vivero", "banner"];

export const isSectionId = (x: unknown): x is SectionId => typeof x === "string" && x in SECTIONS;

// ─── Lectura tolerante ───
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

/** Completa `raw` con `def`, campo por campo; lo que tenga otro tipo se reemplaza por el default. */
function merge<T>(def: T, raw: unknown): T {
  if (Array.isArray(def)) {
    if (!Array.isArray(raw)) return def;
    // Default vacío = lista libre de strings (ej. slugs). Default con elementos = largo fijo
    // (arcos, párrafos): se completa posición a posición.
    if (def.length === 0) return (raw.every((x) => typeof x === "string") ? raw : def) as T;
    return def.map((d, i) => merge(d, raw[i])) as T;
  }
  if (isObj(def)) {
    const src = isObj(raw) ? raw : {};
    return Object.fromEntries(Object.entries(def).map(([k, v]) => [k, merge(v, src[k])])) as T;
  }
  return (typeof raw === typeof def ? raw : def) as T;
}

/** Lee el JSON guardado de una sección; nunca falla: lo que falte o esté mal sale del default. */
export function parseSection<K extends SectionId>(id: K, raw: unknown): SectionDataMap[K] {
  return merge(SECTIONS[id].defaults, raw);
}

// ─── Orden ───
/** Hero primero siempre; el resto por `sort`. Las secciones que falten se agregan visibles con su default. */
export function sortSections(rows: SectionState[]): SectionState[] {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const all = SECTION_ORDER.map(
    (id, i) => byId.get(id) ?? ({ id, sort: 100 + i, visible: true, data: SECTIONS[id].defaults } as SectionState),
  );
  const fixed = all.filter((r) => !SECTIONS[r.id].movable);
  const rest = all.filter((r) => SECTIONS[r.id].movable).sort((a, b) => a.sort - b.sort);
  return [...fixed, ...rest].map((r) => ({ ...r, visible: SECTIONS[r.id].movable ? r.visible : true }));
}

/** Mueve una sección un lugar; no mueve las fijas ni pasa por encima de ellas. Renumera `sort` desde 0. */
export function moveSection(rows: SectionState[], id: SectionId, dir: -1 | 1): SectionState[] {
  const list = sortSections(rows);
  const i = list.findIndex((r) => r.id === id);
  const j = i + dir;
  if (i < 0 || !SECTIONS[id].movable || j < 0 || j >= list.length || !SECTIONS[list[j].id].movable) {
    return list.map((r, k) => ({ ...r, sort: k }));
  }
  [list[i], list[j]] = [list[j], list[i]];
  return list.map((r, k) => ({ ...r, sort: k }));
}

// ─── Resolución contra el catálogo ───
/** Los productos elegidos, en el orden elegido; los que ya no existen (o están ocultos) se saltean. */
export function resolveFavorites<T extends { slug: string }>(slugs: string[], products: T[]): T[] {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  return slugs.flatMap((s) => bySlug.get(s) ?? []).slice(0, MAX_FAVORITES);
}

/** Link de un arco: la ficha del producto si sigue existiendo, si no la tienda. */
export const archHref = (slug: string, existing: Set<string>) => (existing.has(slug) ? `/producto/${slug}` : "/tienda");
