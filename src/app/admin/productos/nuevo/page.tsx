import { fetchCategories, getAllProductsAdmin } from "@/lib/catalog";
import { assertAdminPage } from "@/lib/auth/admin";
import ProductForm from "../ProductForm";

export default async function NewProduct() {
  await assertAdminPage();
  const [categories, products] = await Promise.all([fetchCategories(), getAllProductsAdmin()]);
  return (
    <div>
      <h1 className="mb-8 font-display text-5xl font-light text-forest">Nuevo producto</h1>
      <ProductForm mode="create" categories={categories} others={products.map(({ slug, name }) => ({ slug, name }))} />
    </div>
  );
}
