"use client";

import { createContext, useContext } from "react";
import type { Shop } from "@/lib/shop/store";

const Ctx = createContext<Shop | null>(null);

/** Ajustes, medios de pago y formas de entrega cargados en el panel. */
export function ShopProvider({ shop, children }: { shop: Shop; children: React.ReactNode }) {
  return <Ctx.Provider value={shop}>{children}</Ctx.Provider>;
}

export function useShop() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useShop must be used inside ShopProvider");
  return c;
}
