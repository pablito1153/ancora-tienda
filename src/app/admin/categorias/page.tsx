import Link from "next/link";
import { Plus } from "lucide-react";
import { assertAdminPage } from "@/lib/auth/admin";
import { fetchCategories, getAllProductsAdmin } from "@/lib/catalog";
import type { Category } from "@/data/products";
import ItemActions from "../ItemActions";
import { deleteCategory, moveCategory, setCategoryVisible } from "./actions";

export default async function CategoriesAdmin() {
  await assertAdminPage();
  const [categories, products] = await Promise.all([fetchCategories(), getAllProductsAdmin()]);
  const count = (id: string) => products.filter((p) => p.category === id).length;
  const tops = categories.filter((c) => !c.parent);

  const row = (c: Category, i: number, siblings: Category[]) => {
    const n = count(c.id);
    return (
      <div className={`flex flex-wrap items-center gap-x-5 gap-y-3 py-4 ${c.parent ? "pl-6 sm:pl-12" : ""} ${c.visible ? "" : "opacity-70"}`}>
        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl bg-sage-soft">
          {/* eslint-disable-next-line @next/next/no-img-element -- miniatura del panel */}
          {c.image && <img src={c.image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        </div>
        <div className="min-w-0 flex-1 basis-44">
          <Link href={`/admin/categorias/${c.id}`} className="font-display text-xl leading-tight text-forest hover:underline">
            {c.name}
          </Link>
          <p className="text-xs text-ink/75">
            {c.parent ? "Subcategoría · " : ""}
            {n} {n === 1 ? "producto" : "productos"}
          </p>
        </div>
        <ItemActions
          name={c.name}
          active={c.visible !== false}
          editHref={`/admin/categorias/${c.id}`}
          first={i === 0}
          last={i === siblings.length - 1}
          onMove={moveCategory.bind(null, c.id)}
          onToggle={setCategoryVisible.bind(null, c.id)}
          onDelete={deleteCategory.bind(null, c.id)}
        />
      </div>
    );
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-light text-forest">Categorías</h1>
          <p className="mt-2 max-w-xl text-[15px] text-ink/75">
            El orden vale para el inicio y la tienda. Las subcategorías aparecen al elegir su categoría.
          </p>
        </div>
        <Link href="/admin/categorias/nueva" className="flex min-h-12 items-center gap-2 rounded-full bg-forest px-6 text-sm text-paper transition hover:bg-olive">
          <Plus size={16} aria-hidden /> Nueva categoría
        </Link>
      </div>
      <ul className="mt-8 divide-y divide-forest/10 border-y border-forest/10">
        {tops.map((c, i) => {
          const kids = categories.filter((k) => k.parent === c.id);
          return (
            <li key={c.id}>
              {row(c, i, tops)}
              {kids.length > 0 && (
                <ul className="divide-y divide-forest/10 border-t border-forest/10">
                  {kids.map((k, j) => (
                    <li key={k.id}>{row(k, j, kids)}</li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
