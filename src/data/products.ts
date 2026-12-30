// ─────────────────────────────────────────────────────────────
// Datos mock centralizados. Reemplazar por el catálogo real.
// ─────────────────────────────────────────────────────────────

import { cheapestVariant, finalPrice, type ProductOption } from "../lib/shop/variants.ts";
import type { PlantProfile } from "../lib/plants/finder.ts";

export type CategoryId = string;

export type Category = {
  id: CategoryId;
  name: string;
  description: string;
  image: string;
  /** Categoría madre, si es una subcategoría. */
  parent?: CategoryId | null;
  visible?: boolean;
};

export type Variant = {
  id: string;
  label: string;
  price: number; // ARS
  /** Precio de oferta; vale solo si es menor que `price` (ver finalPrice). */
  salePrice?: number | null;
  /** null = no se controla el stock. */
  stock?: number | null;
  image?: string;
  /** Un valor por cada opción del producto, en el mismo orden. */
  values?: string[];
  active?: boolean;
};

export type Product = {
  slug: string;
  name: string;
  latin?: string;
  category: CategoryId;
  description: string;
  care?: string;
  images: string[];
  variants: Variant[];
  options?: ProductOption[];
  /** Slugs de productos que se ofrecen para sumar en la ficha. */
  addons?: string[];
  popular?: boolean;
  /** Ambiente ideal, para el recomendador. null = no se recomienda. */
  profile?: PlantProfile | null;
};

// Fotos de stock servidas desde /public/stock (next/image las redimensiona).
const u = (id: string, ...[]: [number?]) => `/stock/${id}.jpg`;

const IMG = {
  fiddle: "1453904300235-0f2f60b15b5d",
  haworthia: "1509423350716-97f9360b4e09",
  bonsai: "1512428813834-c702c7702b78",
  monstera: "1614594975525-e45190c55d0b",
  monsteraLeaf: "1525498128493-380d1990a112",
  zz: "1632207691143-643e2a9a9361",
  pothos: "1598880940080-ff9a29891b85",
  rubber: "1501004318641-b39e6451bec6",
  calathea: "1491147334573-44cbb4602074",
  peace: "1593691509543-c55fb32d8de5",
  aloe: "1485955900006-10f4d324d411",
  cactus: "1459411552884-841db9b3cc2a",
  succulents: "1459156212016-c812468e2115",
  echeveria: "1446071103084-c257b5f70672",
  bonsaiBloom: "1599598425947-5202edd56bdb",
  topiary: "1520412099551-62b6bafeb5bb",
  shelf: "1604762524889-3e2fcc145683",
  chair: "1545241047-6083a3684587",
  soilTools: "1416879595882-3373a0480b5b",
  handsSoil: "1622383563227-04401ab4e5ea",
  seedlings: "1466692476868-aef1dfb1e735",
  leaves: "1518531933037-91b2f5f229cc",
};

export const images = {
  hero: u(IMG.shelf, 1600),
  heroArchLeft: u(IMG.zz, 800),
  heroArchCenter: u(IMG.monstera, 800),
  heroArchRight: u(IMG.fiddle, 800),
  banner: u(IMG.leaves, 1600),
};

export const categories: Category[] = [
  { id: "interior", name: "Plantas de interior", description: "Verde para tu living", image: u(IMG.monstera, 800) },
  { id: "exterior", name: "Plantas de exterior", description: "Para patios y balcones", image: u(IMG.topiary, 800) },
  { id: "macetas", name: "Macetas", description: "Cerámica, barro y cemento", image: u(IMG.aloe, 800) },
  { id: "sustratos", name: "Sustratos", description: "La base de todo", image: u(IMG.handsSoil, 800) },
  { id: "accesorios", name: "Accesorios", description: "Herramientas y cuidados", image: u(IMG.soilTools, 800) },
];

export const products: Product[] = [
  {
    slug: "monstera-deliciosa",
    name: "Monstera deliciosa",
    latin: "Monstera deliciosa",
    category: "interior",
    description:
      "La reina del interior: hojas grandes y fenestradas que le dan carácter a cualquier rincón. Crece rápido con luz brillante indirecta y riego moderado.",
    care: "Luz indirecta brillante · Riego cada 7–10 días",
    images: [u(IMG.monstera), u(IMG.monsteraLeaf), u(IMG.chair)],
    variants: [
      { id: "s", label: "Chica · M12", price: 18500 },
      { id: "m", label: "Mediana · M18", price: 32000 },
      { id: "l", label: "Grande · M25", price: 58000 },
    ],
    popular: true,
  },
  {
    slug: "ficus-lyrata",
    name: "Ficus lyrata",
    latin: "Ficus lyrata",
    category: "interior",
    description:
      "Hojas amplias en forma de violín y porte escultórico. Una planta de diseño que transforma un living con una sola pieza.",
    care: "Mucha luz sin sol directo · Riego cada 10 días",
    images: [u(IMG.fiddle), u(IMG.chair), u(IMG.shelf)],
    variants: [
      { id: "s", label: "Chica · M15", price: 24000 },
      { id: "m", label: "Mediana · M22", price: 49000 },
      { id: "l", label: "Grande · M30", price: 92000 },
    ],
    popular: true,
  },
  {
    slug: "zamioculca",
    name: "Zamioculca",
    latin: "Zamioculcas zamiifolia",
    category: "interior",
    description:
      "Casi indestructible: tolera poca luz y olvidos de riego. Follaje brillante y erguido, ideal para quienes empiezan.",
    care: "Luz baja a media · Riego cada 15 días",
    images: [u(IMG.zz), u(IMG.shelf)],
    variants: [
      { id: "s", label: "Chica · M14", price: 16000 },
      { id: "m", label: "Mediana · M20", price: 29500 },
      { id: "l", label: "Grande · M28", price: 52000 },
    ],
    popular: true,
  },
  {
    slug: "pothos-colgante",
    name: "Pothos colgante",
    latin: "Epipremnum aureum",
    category: "interior",
    description:
      "Enredadera de hojas acorazonadas y jaspeadas. Cae en cascada desde repisas y macramés, y se adapta a casi cualquier ambiente.",
    care: "Luz media · Riego cuando el sustrato esté seco",
    images: [u(IMG.pothos), u(IMG.shelf)],
    variants: [
      { id: "s", label: "Chico · M12", price: 9800 },
      { id: "m", label: "Mediano · M16", price: 15500 },
      { id: "l", label: "Grande · M22", price: 27000 },
    ],
    popular: true,
  },
  {
    slug: "gomero",
    name: "Gomero",
    latin: "Ficus elastica",
    category: "interior",
    description:
      "Hojas gruesas, lustrosas y de un verde profundo. Una clásica elegante que crece con el tiempo y acompaña por años.",
    care: "Luz brillante · Riego cada 8–10 días",
    images: [u(IMG.rubber), u(IMG.chair)],
    variants: [
      { id: "s", label: "Chico · M14", price: 14500 },
      { id: "m", label: "Mediano · M20", price: 26000 },
      { id: "l", label: "Grande · M28", price: 48000 },
    ],
  },
  {
    slug: "espatifilo",
    name: "Espatifilo",
    latin: "Spathiphyllum wallisii",
    category: "interior",
    description:
      "Flores blancas que contrastan con su follaje oscuro. Purifica el ambiente y avisa cuando tiene sed.",
    care: "Luz media · Riego frecuente, sin encharcar",
    images: [u(IMG.peace), u(IMG.calathea)],
    variants: [
      { id: "s", label: "Chico · M12", price: 11500 },
      { id: "m", label: "Mediano · M18", price: 19800 },
      { id: "l", label: "Grande · M24", price: 35000 },
    ],
  },
  {
    slug: "ficus-ginseng-bonsai",
    name: "Ficus ginseng bonsái",
    latin: "Ficus microcarpa",
    category: "interior",
    description:
      "Raíces aéreas esculpidas y copa compacta. Un bonsái amable, perfecto para escritorios y mesas ratonas.",
    care: "Luz brillante · Riego cada 6–8 días",
    images: [u(IMG.bonsai), u(IMG.bonsaiBloom)],
    variants: [
      { id: "s", label: "Chico", price: 21000 },
      { id: "m", label: "Mediano", price: 38000 },
      { id: "l", label: "Grande", price: 69000 },
    ],
  },
  {
    slug: "cactus-columnar",
    name: "Cactus columnar",
    latin: "Cereus peruvianus",
    category: "exterior",
    description:
      "Silueta arquitectónica, mínimo mantenimiento y mucho sol. Ideal para balcones y terrazas luminosas.",
    care: "Pleno sol · Riego cada 15–20 días",
    images: [u(IMG.cactus), u(IMG.succulents)],
    variants: [
      { id: "s", label: "Chico · M10", price: 6800 },
      { id: "m", label: "Mediano · M15", price: 13900 },
      { id: "l", label: "Grande · M22", price: 31000 },
    ],
    popular: true,
  },
  {
    slug: "set-de-suculentas",
    name: "Set de suculentas",
    latin: "Variedades surtidas",
    category: "exterior",
    description:
      "Selección de rosetas de distintas formas y colores. Se arman solas en macetas, canteros o composiciones de mesa.",
    care: "Sol directo o luz muy brillante · Riego espaciado",
    images: [u(IMG.succulents), u(IMG.echeveria)],
    variants: [
      { id: "s", label: "Set x3", price: 9500 },
      { id: "m", label: "Set x6", price: 17500 },
      { id: "l", label: "Set x12", price: 32000 },
    ],
    popular: true,
  },
  {
    slug: "topiario-esfera",
    name: "Topiario esfera",
    latin: "Ligustrum / Buxus",
    category: "exterior",
    description:
      "Copa esférica podada a mano sobre tallo recto. Aporta formalidad y estructura a entradas, patios y jardines.",
    care: "Sol a media sombra · Riego regular",
    images: [u(IMG.topiary), u(IMG.bonsaiBloom)],
    variants: [
      { id: "s", label: "Chico · 60 cm", price: 28000 },
      { id: "m", label: "Mediano · 90 cm", price: 52000 },
      { id: "l", label: "Grande · 120 cm", price: 94000 },
    ],
  },
  {
    slug: "maceta-ceramica-arena",
    name: "Maceta cerámica arena",
    category: "macetas",
    description:
      "Cerámica esmaltada en tono arena con plato incluido. Líneas simples que dejan protagonismo a la planta.",
    images: [u(IMG.aloe), u(IMG.haworthia), u(IMG.shelf)],
    variants: [
      { id: "s", label: "Ø 14 cm", price: 8900 },
      { id: "m", label: "Ø 20 cm", price: 14500 },
      { id: "l", label: "Ø 28 cm", price: 24800 },
    ],
    popular: true,
  },
  {
    slug: "maceta-terracota",
    name: "Maceta de terracota",
    category: "macetas",
    description:
      "Barro cocido tradicional que respira y regula la humedad. Un clásico que combina con todo.",
    images: [u(IMG.cactus), u(IMG.succulents)],
    variants: [
      { id: "s", label: "Ø 12 cm", price: 3200 },
      { id: "m", label: "Ø 20 cm", price: 6800 },
      { id: "l", label: "Ø 30 cm", price: 14200 },
    ],
  },
  {
    slug: "maceta-cemento-blanca",
    name: "Maceta de cemento blanca",
    category: "macetas",
    description:
      "Cemento texturado de acabado mate, robusto y de estética nórdica. Apta para interior y exterior.",
    images: [u(IMG.haworthia), u(IMG.zz)],
    variants: [
      { id: "s", label: "Ø 15 cm", price: 7500 },
      { id: "m", label: "Ø 22 cm", price: 13800 },
      { id: "l", label: "Ø 32 cm", price: 26500 },
    ],
  },
  {
    slug: "sustrato-universal",
    name: "Sustrato universal premium",
    category: "sustratos",
    description:
      "Mezcla equilibrada de compost, fibra de coco y perlita. Aireada, nutritiva y lista para usar en la mayoría de las plantas.",
    images: [u(IMG.handsSoil), u(IMG.soilTools)],
    variants: [
      { id: "s", label: "5 litros", price: 4800 },
      { id: "m", label: "20 litros", price: 12900 },
      { id: "l", label: "50 litros", price: 26500 },
    ],
    popular: true,
  },
  {
    slug: "sustrato-cactus-suculentas",
    name: "Sustrato para cactus y suculentas",
    category: "sustratos",
    description:
      "Drenaje rápido con arena gruesa y perlita para que las raíces nunca queden encharcadas.",
    images: [u(IMG.soilTools), u(IMG.succulents)],
    variants: [
      { id: "s", label: "3 litros", price: 3900 },
      { id: "m", label: "10 litros", price: 9800 },
      { id: "l", label: "25 litros", price: 19500 },
    ],
  },
  {
    slug: "kit-de-herramientas",
    name: "Kit de herramientas de jardín",
    category: "accesorios",
    description:
      "Pala, rastrillo y trasplantador de acero con mango de madera. Todo lo que necesitás para trasplantar y cuidar tus plantas.",
    images: [u(IMG.soilTools), u(IMG.seedlings)],
    variants: [
      { id: "s", label: "Kit x3", price: 14900 },
      { id: "m", label: "Kit x5", price: 23500 },
      { id: "l", label: "Kit x8", price: 38000 },
    ],
  },
  {
    slug: "regadera-cobre",
    name: "Regadera de cobre",
    category: "accesorios",
    description:
      "Pico largo para regar con precisión sin mojar las hojas. Un objeto lindo que además se usa todos los días.",
    images: [u(IMG.shelf), u(IMG.seedlings)],
    variants: [
      { id: "s", label: "1 litro", price: 12500 },
      { id: "m", label: "1,5 litros", price: 16800 },
      { id: "l", label: "2 litros", price: 21500 },
    ],
  },
  {
    slug: "kit-almacigos",
    name: "Kit de almácigos",
    category: "accesorios",
    description:
      "Bandeja germinadora con tapa, etiquetas y sustrato de inicio. Para empezar tu propia huerta desde la semilla.",
    images: [u(IMG.seedlings), u(IMG.handsSoil)],
    variants: [
      { id: "s", label: "12 celdas", price: 6500 },
      { id: "m", label: "24 celdas", price: 10900 },
      { id: "l", label: "48 celdas", price: 17800 },
    ],
  },
];

/** Precio más bajo de lo que se puede comprar hoy (o de todo, si está agotado). */
export const minPrice = (p: Product) => finalPrice(cheapestVariant(p.variants));

/** Nombre científico solo si aporta algo (a veces coincide con el común, ej. "Monstera deliciosa"). */
export const latinName = (p: Pick<Product, "name" | "latin">) =>
  p.latin && p.latin.trim().toLowerCase() !== p.name.trim().toLowerCase() ? p.latin : undefined;
