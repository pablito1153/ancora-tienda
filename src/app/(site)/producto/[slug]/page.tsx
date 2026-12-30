import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { after } from "next/server";
import { latinName } from "@/data/products";
import { getCatalog } from "@/lib/catalog";
import { finalPrice, isAvailable } from "@/lib/shop/variants";
import { getShop } from "@/lib/shop/store";
import { recordView } from "@/lib/stats";
import ProductView from "@/components/ProductView";
import ProductCard from "@/components/ProductCard";
import JsonLd from "@/components/JsonLd";
import { SITE_URL } from "@/lib/config";
import { OG_BASE, clip } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { products } = await getCatalog();
  const p = products.find((x) => x.slug === slug);
  if (!p) return { title: "Producto no encontrado", robots: { index: false } };

  const url = `/producto/${p.slug}`;
  const title = latinName(p) ? `${p.name} (${p.latin})` : p.name;
  const description = clip(p.description || `${p.name} en el vivero Ancora.`);
  const images = p.images.slice(0, 4).map((src) => ({ url: src, alt: p.name }));
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { ...OG_BASE, url, title: `${title} — Ancora`, description, images },
    twitter: { card: "summary_large_image", title: `${title} — Ancora`, description, images: images.map((i) => i.url) },
  };
}

export default async function ProductPage({ params }: PageProps<"/producto/[slug]">) {
  const { slug } = await params;
  const [{ products, categories }, { settings }] = await Promise.all([getCatalog(), getShop()]);
  const product = products.find((x) => x.slug === slug);
  if (!product) notFound();
  after(() => recordView(product.slug));

  const category = categories.find((c) => c.id === product.category) ?? { id: product.category, name: product.category };
  const related = products.filter((p) => p.category === product.category && p.slug !== product.slug).slice(0, 4);
  const fill = related.length < 4 ? products.filter((p) => p.popular && p.slug !== product.slug && !related.includes(p)) : [];
  const suggestions = [...related, ...fill].slice(0, 4);
  const parentId = "parent" in category ? category.parent : null;
  const parent = categories.find((c) => c.id === parentId);

  const url = `${SITE_URL}/producto/${product.slug}`;
  const abs = (src: string) => (src.startsWith("http") ? src : `${SITE_URL}${src}`);
  const prices = product.variants.map(finalPrice);
  const offer = {
    priceCurrency: "ARS",
    availability: `https://schema.org/${product.variants.some(isAvailable) ? "InStock" : "OutOfStock"}`,
    itemCondition: "https://schema.org/NewCondition",
    url,
    seller: { "@type": "Organization", name: "Ancora" },
  };
  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    ...(latinName(product) && { alternateName: product.latin }),
    description: product.description,
    image: product.images.map(abs),
    sku: product.slug,
    category: category.name,
    brand: { "@type": "Brand", name: "Ancora" },
    ...(prices.length > 0 && {
      offers:
        prices.length === 1
          ? { "@type": "Offer", price: prices[0], ...offer }
          : {
              "@type": "AggregateOffer",
              lowPrice: Math.min(...prices),
              highPrice: Math.max(...prices),
              offerCount: prices.length,
              ...offer,
            },
    }),
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: category.name,
        item: `${SITE_URL}/tienda?categoria=${encodeURIComponent(category.id)}`,
      },
      { "@type": "ListItem", position: 3, name: product.name, item: url },
    ],
  };

  return (
    <div>
      <JsonLd data={productLd} />
      <JsonLd data={breadcrumbLd} />
      <nav aria-label="Ruta de navegación" className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-hidden px-5 pt-0 text-xs text-ink/75 sm:px-8 sm:pt-2">
        <Link href="/" className="py-3.5 hover:text-forest">Inicio</Link>
        <ChevronRight size={12} />
        {parent && (
          <>
            <Link href={`/tienda?categoria=${parent.id}`} className="shrink-0 py-3.5 hover:text-forest">{parent.name}</Link>
            <ChevronRight size={12} />
          </>
        )}
        <Link href={`/tienda?categoria=${category.id}`} className="shrink-0 py-3.5 hover:text-forest">{category.name}</Link>
        <ChevronRight size={12} />
        <span className="truncate text-forest">{product.name}</span>
      </nav>

      <ProductView key={product.slug} product={product} />

      <section className="bg-cream py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <h2 className="font-display text-4xl font-light text-forest sm:text-5xl">{settings.relatedTitle}</h2>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {suggestions.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
