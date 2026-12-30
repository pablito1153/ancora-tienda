import { notFound } from "next/navigation";
import { assertAdminPage } from "@/lib/auth/admin";
import { fetchCategories, getAllProductsAdmin } from "@/lib/catalog";
import ProductForm from "../ProductForm";

export default async function EditProduct({ params }: PageProps<"/admin/productos/[slug]">) {
  await assertAdminPage();
  const { slug } = await params;
  const [products, categories] = await Promise.all([getAllProductsAdmin(), fetchCategories()]);
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();
  return (
    <div>
      <h1 className="mb-8 font-display text-5xl font-light text-forest">Editar producto</h1>
      <ProductForm key={product.slug} mode="edit" product={product} categories={categories} others={products.filter((p) => p !== product).map(({ slug, name }) => ({ slug, name }))} />
    </div>
  );
}
