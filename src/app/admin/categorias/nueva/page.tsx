import { assertAdminPage } from "@/lib/auth/admin";
import { fetchCategories } from "@/lib/catalog";
import CategoryForm from "../CategoryForm";

export default async function NewCategory() {
  await assertAdminPage();
  const categories = await fetchCategories();
  return (
    <div>
      <h1 className="mb-8 font-display text-5xl font-light text-forest">Nueva categoría</h1>
      <CategoryForm parents={categories.filter((c) => !c.parent)} />
    </div>
  );
}
