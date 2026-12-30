import { CartProvider } from "@/components/CartContext";
import { CatalogProvider } from "@/components/CatalogContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { connection } from "next/server";
import { getCatalog } from "@/lib/catalog";
import { getHomeSections } from "@/lib/home/store";
import JsonLd from "@/components/JsonLd";
import { ShopProvider } from "@/components/ShopContext";
import { BUSINESS_NAME, SITE_URL } from "@/lib/config";
import { instagramUrl, type Settings } from "@/lib/shop/settings";
import { getShop } from "@/lib/shop/store";

// Ficha del negocio para Google (panel de conocimiento, resultados locales).
const storeLd = (s: Settings) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Store", "GardenStore"],
      "@id": `${SITE_URL}/#store`,
      name: BUSINESS_NAME,
      alternateName: "Ancora · Plantines y jardines",
      description: "Vivero: plantas de interior y exterior, plantines, macetas, sustratos y accesorios.",
      ...(s.tagline && { slogan: s.tagline }),
      url: SITE_URL,
      logo: `${SITE_URL}/brand/ancora-logo.svg`,
      image: [`${SITE_URL}/og.jpg`, `${SITE_URL}/brand/vivero-terrario.jpg`],
      ...(s.phone && { telephone: s.phone }),
      ...(s.email && { email: s.email }),
      ...(s.instagram && { sameAs: [instagramUrl(s.instagram)] }),
      address: { "@type": "PostalAddress", addressCountry: "AR" },
      currenciesAccepted: "ARS",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: BUSINESS_NAME,
      inLanguage: "es-AR",
      publisher: { "@id": `${SITE_URL}/#store` },
    },
  ],
});

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  // Siempre dinámico: el catálogo vive en Neon y la DB no está disponible durante el build (Cloudflare).
  // Los datos igual quedan cacheados por getCatalog (unstable_cache).
  await connection();
  const [{ categories, products }, sections, shop] = await Promise.all([getCatalog(), getHomeSections(), getShop()]);
  const showAbout = sections.some((s) => s.id === "vivero" && s.visible);
  return (
    <ShopProvider shop={shop}>
    <CatalogProvider categories={categories} products={products}>
      <JsonLd data={storeLd(shop.settings)} />
      <a
        href="#contenido"
        className="sr-only z-[60] rounded-ctl bg-forest px-5 py-3 text-sm text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      <CartProvider>
        <Header showAbout={showAbout} whatsapp={shop.settings.whatsapp} />
        <main id="contenido" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer settings={shop.settings} />
        <CartDrawer />
      </CartProvider>
    </CatalogProvider>
    </ShopProvider>
  );
}
