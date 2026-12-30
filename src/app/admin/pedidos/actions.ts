"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireStaff } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { findStatus } from "@/lib/shop/orders";

const refresh = () => {
  updateTag("catalog"); // el stock se ve en la tienda
  revalidatePath("/admin", "layout");
};

export async function setOrderStatus(id: number, status: string): Promise<{ error?: string }> {
  await requireStaff("admin");
  const next = findStatus(status);
  if (!next || !Number.isInteger(id)) return { error: "Estado desconocido." };

  const client = await db.connect();
  try {
    await client.query("begin");
    const { rows } = await client.query<{ stock_applied: boolean }>("select stock_applied from orders where id = $1 for update", [id]);
    if (!rows[0]) {
      await client.query("rollback");
      return { error: "El pedido ya no existe." };
    }
    if (rows[0].stock_applied !== next.holdsStock) {
      const items = await client.query<{ product_slug: string; product_name: string; variant_id: string | null; variant_label: string; qty: number }>(
        `select product_slug, max(product_name) as product_name, variant_id, max(variant_label) as variant_label, sum(qty)::int as qty
         from order_items where order_id = $1 and variant_id is not null group by product_slug, variant_id order by 1, 3`,
        [id],
      );
      for (const it of items.rows) {
        // Solo toca variantes que controlan stock; las borradas o sin control se saltean.
        const { rows: v } = await client.query<{ stock: number | null }>(
          "select stock from variants where product_slug = $1 and id = $2 for update",
          [it.product_slug, it.variant_id],
        );
        if (v[0]?.stock == null) continue;
        const stock = v[0].stock + (next.holdsStock ? -it.qty : it.qty);
        if (stock < 0) {
          await client.query("rollback");
          return { error: `No alcanza el stock de ${it.product_name} (${it.variant_label}): quedan ${v[0].stock} y el pedido lleva ${it.qty}.` };
        }
        await client.query("update variants set stock = $3 where product_slug = $1 and id = $2", [it.product_slug, it.variant_id, stock]);
      }
    }
    await client.query("update orders set status = $2, stock_applied = $3 where id = $1", [id, next.value, next.holdsStock]);
    await client.query("commit");
  } catch (e) {
    await client.query("rollback");
    console.error("setOrderStatus falló", e);
    return { error: "No se pudo guardar. Probá de nuevo." };
  } finally {
    client.release();
  }
  refresh();
  return {};
}

export async function deleteOrder(id: number): Promise<{ error?: string }> {
  await requireStaff("admin");
  const { rowCount } = await db.query("delete from orders where id = $1 and not stock_applied", [id]);
  if (!rowCount) return { error: "Primero cancelalo, así se devuelve el stock." };
  refresh();
  return {};
}
