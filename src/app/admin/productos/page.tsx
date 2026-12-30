import Image from "next/image";
import { assertAdminPage } from "@/lib/auth/admin";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getAllProductsAdmin, fetchCategories } from "@/lib/catalog";
import { minPrice } from "@/data/products";
import { formatPrice } from "@/lib/format";
import ItemActions from "../ItemActions";
import { deleteProduct, duplicateProduct, moveProduct, setProductActive } from "../actions";

export default async function ProductsAdmin() {
  await assertAdminPage();
  const [products, categories] = await Promise.all([getAllProductsAdmin(), fetchCategories()]);
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? id;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-light text-forest">Productos</h1>
          <p className="mt-2 text-[15px] text-ink/75">
            {products.length} en total · los ocultos no aparecen en la tienda. Este es el orden en que se ven.
          </p>
        </div>
        <Link
          href="/admin/productos/nuevo"
          className="flex min-h-12 items-center gap-2 rounded-full bg-forest px-6 text-sm text-paper transition hover:bg-olive"
        >
          <Plus size={16} aria-hidden /> Nuevo producto
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="mt-12 text-[15px] text-ink/75">Todavía no cargaste productos.</p>
      ) : (
        <ul className="mt-8 divide-y divide-forest/10 border-y border-forest/10">
          {products.map((p, i) => (
            <li key={p.slug} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
              <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-sage-soft">
                {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="56px" className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1 basis-56">
                <Link href={`/admin/productos/${p.slug}`} className="font-display text-xl leading-tight text-forest hover:underline">
                  {p.name}
                </Link>
                <p className="text-xs text-ink/75">
                  {catName(p.category)} · {p.variants.length} {p.variants.length === 1 ? "variante" : "variantes"}
                  {p.variants.some((v) => v.stock === 0) ? " · Con variantes agotadas" : ""}
                  {p.profile ? " · En el recomendador" : ""}
                  {p.popular ? " · En favoritas del inicio" : ""}
                </p>
              </div>
              <p className="w-28 text-sm tabular-nums text-forest">
                {p.variants.length ? <>desde {formatPrice(minPrice(p))}</> : "—"}
              </p>
              <ItemActions
                name={p.name}
                active={p.active}
                editHref={`/admin/productos/${p.slug}`}
                first={i === 0}
                last={i === products.length - 1}
                onMove={moveProduct.bind(null, p.slug)}
                onToggle={setProductActive.bind(null, p.slug)}
                onDelete={deleteProduct.bind(null, p.slug)}
                onDuplicate={duplicateProduct.bind(null, p.slug)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
