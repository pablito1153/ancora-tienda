import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { parseSettings, type Settings } from "./settings";
import type { DeliveryMethod, PaymentMethod } from "./totals";

export type Shop = { settings: Settings; payments: PaymentMethod[]; deliveries: DeliveryMethod[] };

export async function fetchPayments(): Promise<PaymentMethod[]> {
  const { rows } = await db.query<PaymentMethod>(
    `select id, name, description, adjust_pct as "adjustPct", active from payment_methods order by sort, id`,
  );
  return rows;
}

export async function fetchDeliveries(): Promise<DeliveryMethod[]> {
  const { rows } = await db.query<DeliveryMethod>(
    `select id, name, description, price, free_from as "freeFrom", needs_address as "needsAddress", active
     from delivery_methods order by sort, id`,
  );
  return rows;
}

export async function fetchSettings(): Promise<Settings> {
  const { rows } = await db.query<{ data: unknown }>("select data from settings where id = 1");
  return parseSettings(rows[0]?.data);
}

/** Ajustes, medios de pago y entregas activos. Se invalida con updateTag("shop") desde el panel. */
export const getShop = unstable_cache(
  async (): Promise<Shop> => {
    const [settings, payments, deliveries] = await Promise.all([fetchSettings(), fetchPayments(), fetchDeliveries()]);
    return { settings, payments: payments.filter((p) => p.active), deliveries: deliveries.filter((d) => d.active) };
  },
  ["shop-v2"],
  { tags: ["shop"] },
);
