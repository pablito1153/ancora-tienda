import { notFound } from "next/navigation";
import { assertAdminPage } from "@/lib/auth/admin";
import { fetchCategories } from "@/lib/catalog";
import CategoryForm from "../CategoryForm";

export default async function EditCategory({ params }: PageProps<"/admin/categorias/[id]">) {
  await assertAdminPage();
  const { id } = await params;
  const categories = await fetchCategories();
  const category = categories.find((c) => c.id === id);
  if (!category) notFound();
  return (
    <div>
      <h1 className="mb-8 font-display text-5xl font-light text-forest">Editar categoría</h1>
      <CategoryForm
        key={id}
        category={category}
        parents={categories.filter((c) => !c.parent && c.id !== id)}
        hasChildren={categories.some((c) => c.parent === id)}
      />
    </div>
  );
}
