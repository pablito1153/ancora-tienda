import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getCatalog } from "@/lib/catalog";
import { SITE_URL } from "@/lib/config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // El catálogo vive en Neon y la DB no está disponible durante el build: se arma en cada pedido (cacheado por getCatalog).
  await connection();
  const { categories, products } = await getCatalog();
  const abs = (path: string) => `${SITE_URL}${path}`;
  const img = (src: string) => (src.startsWith("http") ? src : abs(src));

  return [
    { url: abs("/"), changeFrequency: "weekly", priority: 1, images: [abs("/og.jpg")] },
    { url: abs("/tienda"), changeFrequency: "daily", priority: 0.9 },
    { url: abs("/encontra-tu-planta"), changeFrequency: "monthly", priority: 0.6 },
    ...categories.map((c) => ({
      url: abs(`/tienda?categoria=${encodeURIComponent(c.id)}`),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...products.map((p) => ({
      url: abs(`/producto/${p.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.8,
      images: p.images.slice(0, 3).map(img),
    })),
  ];
}
