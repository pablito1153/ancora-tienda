"use server";

import { db } from "@/lib/db";
import { getShop } from "@/lib/shop/store";
import { computeTotals } from "@/lib/shop/totals";
import { finalPrice } from "@/lib/shop/variants";

export type OrderInput = {
  name: string;
  phone: string;
  deliveryId?: number;
  paymentId?: number;
  address: string;
  city: string;
  notes: string;
  items: { slug: string; variantId: string; qty: number }[];
};

const clip = (s: unknown, n: number) => String(s ?? "").trim().slice(0, n);

/**
 * Registra el pedido para las estadísticas. Los precios salen siempre de la base,
 * nunca de lo que mande el navegador. Falla en silencio hacia el cliente: el pedido
 * por WhatsApp no depende de esto.
 */
export async function placeOrder(input: OrderInput): Promise<{ ok: boolean }> {
  try {
    const name = clip(input.name, 120);
    const phone = clip(input.phone, 40);
    const { deliveries, payments } = await getShop();
    const delivery = deliveries.find((d) => d.id === input.deliveryId) ?? deliveries[0];
    const payment = payments.find((p) => p.id === input.paymentId);
    const items = (Array.isArray(input.items) ? input.items : []).slice(0, 50);
    if (name.length < 2 || phone.replace(/\D/g, "").length < 8 || items.length === 0) return { ok: false };

    const client = await db.connect();
    try {
      await client.query("begin");
      const lines: { slug: string; variantId: string; name: string; label: string; price: number; qty: number }[] = [];
      for (const it of items) {
        const qty = Math.min(99, Math.max(1, Math.floor(Number(it.qty) || 0)));
        const { rows } = await client.query<{ name: string; label: string; price: number; salePrice: number | null }>(
          `select p.name, v.label, v.price, v.sale_price as "salePrice" from variants v join products p on p.slug = v.product_slug
           where v.product_slug = $1 and v.id = $2 and p.active and v.active`,
          [clip(it.slug, 80), clip(it.variantId, 80)],
        );
        if (rows[0]) lines.push({ slug: clip(it.slug, 80), variantId: clip(it.variantId, 80), name: rows[0].name, label: rows[0].label, price: finalPrice(rows[0]), qty });
      }
      if (lines.length === 0) {
        await client.query("rollback");
        return { ok: false };
      }
      const totals = computeTotals(lines.reduce((n, l) => n + l.price * l.qty, 0), payment, delivery);
      const address = delivery?.needsAddress;
      const { rows } = await client.query<{ id: number }>(
        `insert into orders (customer_name, phone, delivery, address, city, notes, total, subtotal, payment_method, payment_adjust, delivery_cost)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id`,
        [
          name, phone, delivery?.name ?? "A coordinar",
          (address && clip(input.address, 200)) || null, (address && clip(input.city, 80)) || null, clip(input.notes, 500) || null,
          totals.total, totals.subtotal, payment?.name ?? null, totals.adjust, totals.delivery,
        ],
      );
      for (const l of lines) {
        await client.query(
          "insert into order_items (order_id, product_slug, product_name, variant_label, unit_price, qty, variant_id) values ($1,$2,$3,$4,$5,$6,$7)",
          [rows[0].id, l.slug, l.name, l.label, l.price, l.qty, l.variantId],
        );
      }
      await client.query("commit");
      return { ok: true };
    } catch (e) {
      await client.query("rollback");
      throw e;
    } finally {
      client.release();
    }
  } catch (e) {
    console.error("placeOrder falló", e);
    return { ok: false };
  }
}
