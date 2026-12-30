import type { Metadata } from "next";
import { getCatalog } from "@/lib/catalog";
import { getShop } from "@/lib/shop/store";
import { getHomeSections } from "@/lib/home/store";
import { resolveFavorites, type SectionState } from "@/lib/home/sections";
import HeroSection from "@/components/home/HeroSection";
import CategoriesSection from "@/components/home/CategoriesSection";
import FinderSection from "@/components/home/FinderSection";
import FavoritesSection from "@/components/home/FavoritesSection";
import AboutSection from "@/components/home/AboutSection";
import BannerSection from "@/components/home/BannerSection";
import { OG_BASE, OG_DEFAULT_IMAGE } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { seoTitle: title, seoDescription: description } = (await getShop()).settings;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    openGraph: { ...OG_BASE, url: "/", title, description, images: [OG_DEFAULT_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
  };
}

/** El orden, la visibilidad y el contenido de cada sección se configuran en el panel (Inicio). */
export default async function Home() {
  const [{ categories, products }, all] = await Promise.all([getCatalog(), getHomeSections()]);
  const sections = all.filter((s) => s.visible);
  const productSlugs = new Set(products.map((p) => p.slug));
  const showAboutLink = sections.some((s) => s.id === "vivero");

  const render = (s: SectionState) => {
    switch (s.id) {
      case "hero":
        return <HeroSection key={s.id} data={s.data} productSlugs={productSlugs} showAboutLink={showAboutLink} />;
      case "categorias":
        return <CategoriesSection key={s.id} data={s.data} categories={categories.filter((c) => !c.parent)} />;
      case "recomendador":
        return products.some((p) => p.profile) ? <FinderSection key={s.id} data={s.data} /> : null;
      case "favoritas": {
        const favs = resolveFavorites(s.data.slugs, products);
        return favs.length ? <FavoritesSection key={s.id} data={s.data} products={favs} /> : null;
      }
      case "vivero":
        return <AboutSection key={s.id} data={s.data} />;
      case "banner":
        return <BannerSection key={s.id} data={s.data} />;
    }
  };

  return <>{sections.map(render)}</>;
}
