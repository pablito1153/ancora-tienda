import Link from "next/link";
import { assertAdminPage } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { deliveryName, findStatus, ORDER_STATUSES } from "@/lib/shop/orders";
import OrderActions from "./OrderActions";

const PAGE = 30;
const fmt = new Intl.DateTimeFormat("es-AR", {
  day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "America/Argentina/Cordoba",
});

type Order = {
  id: string; created_at: Date; customer_name: string; phone: string; delivery: string; address: string | null; city: string | null;
  notes: string | null; subtotal: number | null; total: number; status: string; payment_method: string | null; payment_adjust: number;
  delivery_cost: number | null; full_count: number;
  items: { name: string; label: string; price: number; qty: number }[];
};

export default async function OrdersAdmin({ searchParams }: PageProps<"/admin/pedidos">) {
  await assertAdminPage("admin");
  const sp = await searchParams;
  const status = findStatus(sp.estado)?.value ?? null;
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(sp.pagina)) || 1));
  const { rows } = await db.query<Order>(
    `select o.*, count(*) over ()::int as full_count,
       (select coalesce(json_agg(json_build_object('name', i.product_name, 'label', i.variant_label, 'price', i.unit_price, 'qty', i.qty) order by i.id), '[]')
        from order_items i where i.order_id = o.id) as items
     from orders o where $1::text is null or o.status = $1
     order by o.created_at desc limit ${PAGE} offset $2`,
    [status, (page - 1) * PAGE],
  );
  const total = rows[0]?.full_count ?? 0;
  const href = (s: string | null, p = 1) => {
    const q = new URLSearchParams({ ...(s && { estado: s }), ...(p > 1 && { pagina: String(p) }) }).toString();
    return `/admin/pedidos${q ? `?${q}` : ""}`;
  };
  const tab = (on: boolean) => `flex min-h-11 items-center rounded-full border px-4 text-sm transition ${on ? "border-forest bg-forest text-paper" : "border-forest/15 text-forest hover:bg-forest/5"}`;

  return (
    <div>
      <h1 className="font-display text-5xl font-light text-forest">Pedidos</h1>
      <p className="mt-2 max-w-2xl text-[15px] text-ink/75">
        Se guardan cuando el cliente toca «Finalizar pedido por WhatsApp». Al pasar uno a Confirmado o Entregado se descuenta el stock; si lo cancelás, se devuelve.
      </p>
      <nav aria-label="Filtrar por estado" className="mt-6 flex flex-wrap gap-2">
        <Link href={href(null)} aria-current={!status ? "page" : undefined} className={tab(!status)}>Todos</Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s.value} href={href(s.value)} aria-current={status === s.value ? "page" : undefined} className={tab(status === s.value)}>{s.label}</Link>
        ))}
      </nav>
      {rows.length === 0 ? (
        <p className="mt-12 text-[15px] text-ink/75">No hay pedidos para mostrar.</p>
      ) : (
        <ul className="mt-8 divide-y divide-forest/10 border-y border-forest/10">
          {rows.map((o) => (
            <li key={o.id} className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4 py-6">
              <div className="min-w-0 flex-1 basis-80">
                <h2 className="font-display text-2xl leading-tight text-forest">{o.customer_name}</h2>
                <p className="text-xs text-ink/75">N.º {o.id} · {fmt.format(o.created_at)}</p>
                <ul className="mt-3 space-y-1 text-sm text-ink">
                  {o.items.map((i, k) => (
                    <li key={k}>{i.qty} × {i.name} <span className="text-ink/75">({i.label})</span> · <span className="tabular-nums">{formatPrice(i.price * i.qty)}</span></li>
                  ))}
                </ul>
                {o.notes && <p className="mt-3 text-sm italic text-ink/75">«{o.notes}»</p>}
              </div>
              <div className="basis-72 space-y-3 text-sm text-ink/80">
                <p className="font-display text-3xl text-forest lining-nums tabular-nums">{formatPrice(o.total)}</p>
                <p>
                  {deliveryName(o.delivery)}
                  {o.delivery_cost ? ` · ${formatPrice(o.delivery_cost)}` : ""}
                  {(o.address || o.city) && <span className="block">{[o.address, o.city].filter(Boolean).join(", ")}</span>}
                  {o.payment_method && (
                    <span className="block">
                      {o.payment_method}
                      {o.payment_adjust ? ` (${o.payment_adjust > 0 ? "+" : "−"}${formatPrice(Math.abs(o.payment_adjust))})` : ""}
                    </span>
                  )}
                  <a href={`tel:${o.phone.replace(/[^\d+]/g, "")}`} className="block text-forest underline underline-offset-4">{o.phone}</a>
                </p>
                <OrderActions id={Number(o.id)} status={o.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
      {(page > 1 || total > page * PAGE) && (
        <div className="mt-6 flex justify-between">
          {page > 1 ? <Link href={href(status, page - 1)} className={tab(false)}>Más nuevos</Link> : <span />}
          {total > page * PAGE && <Link href={href(status, page + 1)} className={tab(false)}>Más viejos</Link>}
        </div>
      )}
    </div>
  );
}
