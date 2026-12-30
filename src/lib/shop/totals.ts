/** Medios de pago, formas de entrega y la cuenta del pedido. Puro: lo usan el checkout y el servidor. */
import { formatPrice } from "../format.ts";

export type PaymentMethod = { id: number; name: string; description: string; adjustPct: number; active: boolean };
export type DeliveryMethod = {
  id: number;
  name: string;
  description: string;
  /** null = a coordinar; 0 = sin cargo. */
  price: number | null;
  freeFrom: number | null;
  needsAddress: boolean;
  active: boolean;
};

export type Totals = { subtotal: number; adjust: number; delivery: number | null; total: number };

/** El descuento o recargo se aplica a los productos, no al envío. `delivery` null = a coordinar. */
export function computeTotals(
  subtotal: number,
  payment?: Pick<PaymentMethod, "adjustPct"> | null,
  delivery?: Pick<DeliveryMethod, "price" | "freeFrom"> | null,
): Totals {
  const adjust = Math.round((subtotal * (payment?.adjustPct ?? 0)) / 100) || 0;
  const free = delivery?.freeFrom != null && subtotal >= delivery.freeFrom;
  const cost = delivery ? (free ? 0 : delivery.price) : null;
  return { subtotal, adjust, delivery: cost, total: subtotal + adjust + (cost ?? 0) };
}

export const adjustLabel = (pct: number) => (pct < 0 ? `${-pct}% de descuento` : pct > 0 ? `${pct}% de recargo` : "");

export const deliverySummary = (d: Pick<DeliveryMethod, "price" | "freeFrom">) => {
  const cost = d.price === null ? "Costo a coordinar" : d.price === 0 ? "Sin cargo" : formatPrice(d.price);
  return d.freeFrom != null ? `${cost}, gratis desde ${formatPrice(d.freeFrom)}` : cost;
};
