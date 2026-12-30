import type { Metadata } from "next";

/** Campos de Open Graph comunes. Next reemplaza `openGraph` entero en cada página, así que se reutilizan acá. */
export const OG_BASE = {
  type: "website",
  locale: "es_AR",
  siteName: "Ancora",
} satisfies NonNullable<Metadata["openGraph"]>;

export const OG_DEFAULT_IMAGE = {
  url: "/og.jpg",
  width: 1200,
  height: 630,
  alt: "Armado de suculentas en maceta de barro, hecho en Ancora",
};

/** Recorta un texto a ~160 caracteres sin cortar palabras (largo útil de una meta description). */
export function clip(text: string, max = 160) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return t.slice(0, t.lastIndexOf(" ", max - 1)).replace(/[,.;:]$/, "") + "…";
}
