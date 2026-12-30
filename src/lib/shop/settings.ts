/**
 * Datos del negocio y textos sueltos del sitio, editables en el panel (Ajustes). Para sumar uno:
 * agregarlo acá y usarlo donde haga falta; el formulario se arma solo. Archivo puro.
 */
type Field = { label: string; default: string; max: number; multiline?: boolean; required?: boolean; help?: string };

const GROUPS_DEF = {
  "Datos de contacto": {
    whatsapp: {
      label: "WhatsApp que recibe los pedidos",
      default: "5493516773001",
      max: 20,
      required: true,
      help: "Con código de país y sin el 15. Ej: 5493516773001.",
    },
    phone: { label: "Teléfono que se muestra", default: "+54 9 351 677-3001", max: 40 },
    email: { label: "Email", default: "vivero@grupoancora.com.ar", max: 80 },
    instagram: { label: "Usuario de Instagram", default: "@ancora.vivero", max: 40 },
    hours: { label: "Horarios", default: "Lunes a sábado · 9 a 13 h y 16 a 20 h", max: 120 },
  },
  Tienda: {
    shopTitle: { label: "Título de la tienda", default: "Todo el vivero", max: 60, required: true },
    shopText: {
      label: "Bajada de la tienda",
      default: "Plantas, macetas, sustratos y accesorios para armar tu rincón verde.",
      max: 200,
      multiline: true,
    },
    priceNote: { label: "Aclaración debajo del precio", default: "Precio en pesos argentinos · IVA incluido", max: 100 },
    addonsTitle: { label: "Título de los agregados", default: "Sumale a tu pedido", max: 60, required: true },
    relatedTitle: { label: "Título de productos relacionados", default: "Completá tu rincón verde", max: 60, required: true },
  },
  "Finalizar compra": {
    checkoutIntro: {
      label: "Texto de introducción",
      default: "Completá tus datos y enviá el pedido por WhatsApp. Te respondemos para confirmar stock y forma de pago.",
      max: 240,
      multiline: true,
    },
    orderGreeting: { label: "Saludo del mensaje de WhatsApp", default: "¡Hola Ancora! 🌿 Quiero hacer este pedido:", max: 120, required: true },
    orderClosing: { label: "Cierre del mensaje de WhatsApp", default: "¡Gracias!", max: 120 },
  },
  "Pie de página": {
    tagline: { label: "Frase", default: "Un poco de naturaleza, todos los días.", max: 100 },
    footerNote: { label: "Texto junto al año", default: "Ancora · Plantines y jardines", max: 80 },
  },
  Google: {
    seoTitle: { label: "Título del sitio en Google", default: "Ancora — Vivero, plantines y jardines", max: 70, required: true },
    seoDescription: {
      label: "Descripción del sitio en Google",
      default:
        "Vivero Ancora: plantas de interior y exterior, plantines, macetas, sustratos y accesorios. Armá tu pedido online y lo coordinamos por WhatsApp.",
      max: 200,
      multiline: true,
      required: true,
    },
  },
} satisfies Record<string, Record<string, Field>>;

type Groups = typeof GROUPS_DEF;
type KeyOf<G> = G extends unknown ? keyof G : never;
export type SettingKey = KeyOf<Groups[keyof Groups]>;
export type Settings = Record<SettingKey, string>;

export const SETTING_GROUPS: { title: string; fields: (Field & { key: SettingKey })[] }[] = Object.entries(GROUPS_DEF).map(
  ([title, fields]) => ({
    title,
    fields: Object.entries(fields as Record<string, Field>).map(([key, f]) => ({ ...f, key: key as SettingKey })),
  }),
);
const FIELDS = SETTING_GROUPS.flatMap((g) => g.fields);

/** Lee lo guardado; lo que falte o tenga otro tipo sale del valor por defecto. */
export function parseSettings(raw: unknown): Settings {
  const src = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  return Object.fromEntries(
    FIELDS.map((f) => [f.key, typeof src[f.key] === "string" ? (src[f.key] as string) : f.default]),
  ) as Settings;
}

export function validateSettings(s: Settings): string | null {
  for (const f of FIELDS) {
    if (f.required && !s[f.key].trim()) return `Completá «${f.label}».`;
    if (s[f.key].length > f.max) return `«${f.label}» es demasiado largo (máximo ${f.max} caracteres).`;
  }
  if (!/^\d{8,15}$/.test(s.whatsapp)) return "El WhatsApp tiene que tener entre 8 y 15 números, con código de país.";
  if (s.email && !/^\S+@\S+\.\S+$/.test(s.email)) return "Revisá el email.";
  if (s.instagram && !/^@?[\w.]+$/.test(s.instagram)) return "Revisá el usuario de Instagram (solo el nombre, sin el link).";
  return null;
}

export const instagramUrl = (user: string) => `https://www.instagram.com/${user.replace(/^@/, "")}/`;
