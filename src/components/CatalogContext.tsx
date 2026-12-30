"use client";

import { createContext, useContext, useMemo } from "react";
import type { Category, Product } from "@/data/products";

type Ctx = {
  categories: Category[];
  products: Product[];
  getProduct: (slug: string) => Product | undefined;
  getCategory: (id: string) => Category;
};

const CatalogCtx = createContext<Ctx | null>(null);

export function CatalogProvider({
  categories,
  products,
  children,
}: {
  categories: Category[];
  products: Product[];
  children: React.ReactNode;
}) {
  const value = useMemo<Ctx>(
    () => ({
      categories,
      products,
      getProduct: (slug) => products.find((p) => p.slug === slug),
      getCategory: (id) => categories.find((c) => c.id === id) ?? { id, name: id, description: "", image: "" },
    }),
    [categories, products],
  );
  return <CatalogCtx.Provider value={value}>{children}</CatalogCtx.Provider>;
}

export function useCatalog() {
  const c = useContext(CatalogCtx);
  if (!c) throw new Error("useCatalog must be used inside CatalogProvider");
  return c;
}
