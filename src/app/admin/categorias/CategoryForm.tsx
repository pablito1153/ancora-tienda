"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { Category } from "@/data/products";
import ImageField from "../ImageField";
import { fieldCls, labelCls } from "../inicio/forms/ui";
import { saveCategory } from "./actions";

export default function CategoryForm({ category, parents, hasChildren = false }: { category?: Category; parents: Category[]; hasChildren?: boolean }) {
  const [state, action, pending] = useActionState(saveCategory.bind(null, category?.id ?? null), undefined);
  // Controlados: React vacía los campos no controlados después de una acción con error.
  const [d, setD] = useState({
    name: category?.name ?? "",
    description: category?.description ?? "",
    parent: category?.parent ?? "",
    visible: category?.visible ?? true,
    image: category?.image ?? "",
  });
  return (
    <form action={action} className="max-w-3xl space-y-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={labelCls}>Nombre</span>
          <input name="name" required maxLength={40} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} className={fieldCls} placeholder="Ej: Suculentas" />
        </label>
        <label className="block">
          <span className={labelCls}>Dentro de</span>
          <select name="parent" value={d.parent} onChange={(e) => setD({ ...d, parent: e.target.value })} disabled={hasChildren} className={`${fieldCls} disabled:opacity-60`}>
            <option value="">Ninguna: es una categoría principal</option>
            {parents.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          {hasChildren && <span className="mt-1.5 block text-xs text-ink/75">Tiene subcategorías, así que es siempre principal.</span>}
        </label>
        <label className="block sm:col-span-2">
          <span className={labelCls}>Descripción (opcional)</span>
          <input name="description" maxLength={160} value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} className={fieldCls} placeholder="Una frase corta, sin punto final" />
        </label>
      </div>
      <input type="hidden" name="image" value={d.image} />
      <ImageField
        label={d.parent ? "Foto (opcional)" : "Foto"}
        value={d.image}
        onChange={(image) => setD((x) => ({ ...x, image }))}
        hint="Las categorías principales se muestran con foto en el inicio."
      />
      <label className="flex min-h-11 items-center gap-3 text-[15px] text-forest">
        <input type="checkbox" name="visible" checked={d.visible} onChange={(e) => setD({ ...d, visible: e.target.checked })} className="h-5 w-5 accent-[#303e30]" />
        Visible en la tienda
      </label>
      <p className="!mt-1 text-xs text-ink/75">Si la ocultás, tampoco se ven sus subcategorías ni sus productos.</p>
      <p role="alert" className="min-h-5 text-sm text-clay-ink">
        {state?.error}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="flex min-h-12 items-center rounded-full bg-forest px-8 text-[15px] text-paper transition hover:bg-olive disabled:opacity-60">
          {pending ? "Guardando…" : category ? "Guardar cambios" : "Crear categoría"}
        </button>
        <Link href="/admin/categorias" className="flex min-h-12 items-center rounded-full px-6 text-sm text-forest transition hover:bg-forest/5">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
