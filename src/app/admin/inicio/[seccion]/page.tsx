import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { assertAdminPage } from "@/lib/auth/admin";
import { fetchCategories, getAllProductsAdmin } from "@/lib/catalog";
import { isSectionId, SECTIONS } from "@/lib/home/sections";
import { getHomeSectionsAdmin } from "@/lib/home/store";
import HeroForm from "../forms/HeroForm";
import CategoriesForm from "../forms/CategoriesForm";
import FavoritesForm from "../forms/FavoritesForm";
import AboutForm from "../forms/AboutForm";
import FinderForm from "../forms/FinderForm";
import BannerForm from "../forms/BannerForm";

export default async function EditSection({ params }: PageProps<"/admin/inicio/[seccion]">) {
  await assertAdminPage();
  const { seccion } = await params;
  if (!isSectionId(seccion)) notFound();

  const [sections, products, categories] = await Promise.all([getHomeSectionsAdmin(), getAllProductsAdmin(), fetchCategories()]);
  const section = sections.find((s) => s.id === seccion)!;
  const options = products.map((p) => ({ slug: p.slug, name: p.name, image: p.images[0], active: p.active }));

  let form: React.ReactNode;
  switch (section.id) {
    case "hero":
      form = <HeroForm data={section.data} products={options} />;
      break;
    case "categorias":
      form = <CategoriesForm data={section.data} categories={categories.filter((c) => !c.parent).map(({ id, name, image }) => ({ id, name, image }))} />;
      break;
    case "favoritas":
      form = <FavoritesForm data={section.data} products={options} />;
      break;
    case "vivero":
      form = <AboutForm data={section.data} />;
      break;
    case "recomendador":
      form = <FinderForm data={section.data} />;
      break;
    case "banner":
      form = <BannerForm data={section.data} />;
      break;
  }

  return (
    <div>
      <Link href="/admin/inicio" className="mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm text-forest hover:underline">
        <ArrowLeft size={15} aria-hidden /> Inicio
      </Link>
      <h1 className="mb-8 font-display text-5xl font-light text-forest">{SECTIONS[section.id].label}</h1>
      {form}
    </div>
  );
}
