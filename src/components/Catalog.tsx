"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { minPrice, type CategoryId } from "@/data/products";
import { useShop } from "./ShopContext";
import { useCatalog } from "./CatalogContext";
import ProductCard from "./ProductCard";

type Sort = "relevance" | "price-asc" | "price-desc";

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

export default function Catalog({ initialCategory, initialQuery = "" }: { initialCategory: CategoryId | "all"; initialQuery?: string }) {
  const { categories, products } = useCatalog();
  const { settings } = useShop();
  const parentOf = useMemo(() => new Map(categories.map((c) => [c.id, c.parent])), [categories]);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<CategoryId | "all">(initialCategory);
  const [sort, setSort] = useState<Sort>("relevance");

  const results = useMemo(() => {
    const q = normalize(query.trim());
    let list = products.filter((p) => {
      if (category !== "all" && p.category !== category && parentOf.get(p.category) !== category) return false;
      if (!q) return true;
      return normalize(`${p.name} ${p.latin ?? ""} ${p.description}`).includes(q);
    });
    if (sort === "price-asc") list = [...list].sort((a, b) => minPrice(a) - minPrice(b));
    if (sort === "price-desc") list = [...list].sort((a, b) => minPrice(b) - minPrice(a));
    return list;
  }, [query, category, sort, products, parentOf]);

  const countFor = (id: CategoryId | "all") =>
    id === "all" ? products.length : products.filter((p) => p.category === id || parentOf.get(p.category) === id).length;

  const current = categories.find((c) => c.id === category);
  const topId = current?.parent ?? current?.id;
  const subs = topId ? categories.filter((c) => c.parent === topId) : [];

  return (
    <div>
      {/* Page heading */}
      <section className="bg-sage/60">
        <div className="mx-auto max-w-7xl px-5 pb-10 pt-8 sm:px-8 sm:pb-14 sm:pt-12">
          <h1 className="rise font-display text-5xl font-light text-forest sm:text-7xl">
            {current ? current.name : settings.shopTitle}
          </h1>
          <p className="rise d1 mt-3 max-w-md text-[15px] text-ink/85">
            {current ? current.description && current.description.replace(/\.$/, "") + "." : settings.shopText}
          </p>
          {products.some((p) => p.profile) && (
            <Link href="/encontra-tu-planta" className="rise d2 mt-5 inline-block border-b border-forest/40 pb-1 text-[15px] text-forest transition hover:border-forest">
              ¿No sabés cuál elegir? Encontrá tu planta
            </Link>
          )}
        </div>
      </section>

      {/* Toolbar */}
      <div className="sticky top-16 z-30 border-b border-forest/10 bg-paper/90 backdrop-blur-md sm:top-20">
        <div className="mx-auto max-w-7xl px-5 py-3 sm:px-8 xl:flex xl:flex-wrap xl:items-center xl:gap-x-6">
          <div className="flex items-center gap-3 xl:w-[380px]">
            <label className="relative flex-1">
              <span className="sr-only">Buscar productos</span>
              <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/75" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar…"
                className="h-11 w-full rounded-ctl border border-forest/15 bg-paper pl-11 pr-10 text-[15px] text-ink outline-none transition placeholder:text-ink/75 focus:border-forest focus:ring-2 focus:ring-forest/20"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink/75 after:absolute after:-inset-2 hover:bg-forest/5"
                  aria-label="Limpiar búsqueda"
                >
                  <X size={15} />
                </button>
              )}
            </label>
            <label className="relative shrink-0">
              <span className="sr-only">Ordenar</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="h-11 appearance-none rounded-ctl border border-forest/15 bg-paper pl-4 pr-9 text-[13px] text-forest outline-none focus:border-forest focus:ring-2 focus:ring-forest/20"
              >
                <option value="relevance">Destacados</option>
                <option value="price-asc">Menor precio</option>
                <option value="price-desc">Mayor precio</option>
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-forest" />
            </label>
          </div>

          <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0 xl:mt-0 xl:min-w-0 xl:flex-1">
            {[{ id: "all" as const, name: "Todo" }, ...categories.filter((c) => !c.parent)].map((c) => {
              const active = c.id === "all" ? !current : topId === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-ctl border px-4 text-[13px] transition ${
                    active
                      ? "border-forest bg-forest text-paper"
                      : "border-forest/15 text-forest hover:border-forest/40"
                  }`}
                >
                  {c.name}
                  <span className={`text-xs ${active ? "text-paper/60" : "text-ink/75"}`}>{countFor(c.id)}</span>
                </button>
              );
            })}
          </div>
          {subs.length > 0 && (
            <div className="no-scrollbar -mx-5 mt-1 flex gap-5 overflow-x-auto px-5 sm:mx-0 sm:px-0 xl:w-full" role="group" aria-label="Subcategorías">
              {[{ id: topId!, name: "Todas" }, ...subs].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  aria-pressed={category === c.id}
                  className={`min-h-11 shrink-0 text-[13px] underline-offset-[6px] transition ${category === c.id ? "text-forest underline" : "text-ink/75 hover:text-forest"}`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Grid */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <h2 className="sr-only">Productos</h2>
        <p className="mb-8 text-xs uppercase tracking-[0.2em] text-ink/75">
          {results.length} {results.length === 1 ? "producto" : "productos"}
        </p>
        {results.length === 0 ? (
          <div className="fade flex flex-col items-center py-20 text-center">
            <p className="font-display text-3xl text-forest">No encontramos resultados</p>
            <p className="mt-2 text-sm text-ink/75">Probá con otra palabra o cambiá de categoría.</p>
            <button
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
              className="mt-6 rounded-ctl border border-forest px-6 py-3 text-sm text-forest transition hover:bg-forest hover:text-paper"
            >
              Ver todos los productos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {results.map((p, i) => (
              <div key={p.slug} className="rise" style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}>
                <ProductCard product={p} priority={i < 4} showCategory={!current} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
