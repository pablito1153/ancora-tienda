import type { Metadata } from "next";
import PlantFinder from "@/components/PlantFinder";
import { OG_BASE, OG_DEFAULT_IMAGE } from "@/lib/seo";

const title = "Encontrá tu planta";
const description =
  "Contanos cuánta luz hay, cada cuánto regás y si tenés mascotas: te recomendamos las plantas del vivero Ancora que mejor van en ese lugar.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/encontra-tu-planta" },
  openGraph: { ...OG_BASE, url: "/encontra-tu-planta", title: `${title} — Ancora`, description, images: [OG_DEFAULT_IMAGE] },
};

export default function FinderPage() {
  return <PlantFinder />;
}
