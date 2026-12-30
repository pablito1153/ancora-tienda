import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false } };

/** Cualquier URL que no existe cae acá, para que el 404 salga con el encabezado y el pie del sitio. */
export default function UnknownPage() {
  notFound();
}
