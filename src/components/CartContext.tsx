"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Product, Variant } from "@/data/products";
import { finalPrice, maxQty } from "@/lib/shop/variants";
import { useCatalog } from "./CatalogContext";

type StoredItem = { slug: string; variantId: string; qty: number };

export type CartLine = {
  key: string;
  product: Product;
  variant: Variant;
  qty: number;
};

type CartCtx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  hydrated: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  add: (slug: string, variantId: string, qty: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "ancora-cart-v1";
const Ctx = createContext<CartCtx | null>(null);
const keyOf = (slug: string, variantId: string) => `${slug}::${variantId}`;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { getProduct } = useCatalog();
  const [items, setItems] = useState<StoredItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Hydrate from localStorage after mount (must not run during SSR to avoid hydration mismatch).
  useEffect(() => {
    let stored: StoredItem[] = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(parsed)) stored = parsed;
    } catch {
      /* ignore */
    }
    /* eslint-disable react-hooks/set-state-in-effect */
    setItems(stored);
    setHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items, hydrated]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const lines = useMemo<CartLine[]>(() => {
    const out: CartLine[] = [];
    for (const it of items) {
      const product = getProduct(it.slug);
      const variant = product?.variants.find((v) => v.id === it.variantId);
      // Lo que se agotó o ya no está a la venta no se muestra; la cantidad nunca supera el stock.
      const qty = variant ? Math.min(it.qty, maxQty(variant)) : 0;
      if (product && variant && qty > 0) out.push({ key: keyOf(it.slug, it.variantId), product, variant, qty });
    }
    return out;
  }, [items, getProduct]);

  const add = useCallback((slug: string, variantId: string, qty: number) => {
    setItems((prev) => {
      const exists = prev.find((i) => i.slug === slug && i.variantId === variantId);
      if (exists) {
        return prev.map((i) => (i === exists ? { ...i, qty: Math.min(99, i.qty + qty) } : i));
      }
      return [...prev, { slug, variantId, qty }];
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      prev
        .map((i) => (keyOf(i.slug, i.variantId) === key ? { ...i, qty: Math.min(99, qty) } : i))
        .filter((i) => i.qty > 0),
    );
  }, []);

  const remove = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => keyOf(i.slug, i.variantId) !== key));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.qty * finalPrice(l.variant), 0),
      hydrated,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      add,
      setQty,
      remove,
      clear,
    }),
    [lines, hydrated, isOpen, add, setQty, remove, clear],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
