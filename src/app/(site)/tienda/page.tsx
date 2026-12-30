import type { Metadata } from "next";
import Catalog from "@/components/Catalog";
import type { CategoryId } from "@/data/products";
import { getCatalog } from "@/lib/catalog";
import { OG_BASE, OG_DEFAULT_IMAGE } from "@/lib/seo";

async function resolveCategory(searchParams: PageProps<"/tienda">["searchParams"]) {
  const sp = await searchParams;
  const { categories } = await getCatalog();
  const raw = typeof sp.categoria === "string" ? sp.categoria : "";
  return categories.find((c) => c.id === raw);
}

export async function generateMetadata({ searchParams }: PageProps<"/tienda">): Promise<Metadata> {
  const category = await resolveCategory(searchParams);
  if (!category) {
    return {
      title: "Tienda: plantas, macetas y accesorios",
      description:
        "Catálogo completo del vivero Ancora: plantas de interior y exterior, plantines, macetas, sustratos y accesorios. Elegí, armá tu pedido y lo coordinamos por WhatsApp.",
      alternates: { canonical: "/tienda" },
      openGraph: { ...OG_BASE, url: "/tienda", title: "Tienda — Ancora", images: [OG_DEFAULT_IMAGE] },
    };
  }
  const url = `/tienda?categoria=${encodeURIComponent(category.id)}`;
  return {
    title: category.name,
    description: `${category.description ? `${category.description.replace(/\.$/, "")}. ` : ""}${category.name} en el vivero Ancora: elegí tus favoritas y armá tu pedido online.`,
    alternates: { canonical: url },
    openGraph: { ...OG_BASE, url, title: `${category.name} — Ancora`, images: [category.image ? { url: category.image } : OG_DEFAULT_IMAGE] },
  };
}

export default async function TiendaPage({ searchParams }: PageProps<"/tienda">) {
  const category = await resolveCategory(searchParams);
  const initial: CategoryId | "all" = category ? category.id : "all";
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.slice(0, 80) : "";
  return <Catalog key={`${initial}:${query}`} initialCategory={initial} initialQuery={query} />;
}
