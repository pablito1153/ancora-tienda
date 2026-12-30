import { formatPrice } from "@/lib/format";
import { assertAdminPage } from "@/lib/auth/admin";
import { deliveryName } from "@/lib/shop/orders";
import { getDashboard } from "@/lib/stats";

const dayFmt = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", timeZone: "UTC" });
const dateTimeFmt = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function AdminHome() {
  await assertAdminPage("admin");
  const d = await getDashboard();
  const t = d.totals;
  const maxDay = Math.max(1, ...d.perDay.map((x) => x.orders));

  const conversion = t.views30 > 0 ? `${((t.orders30 / t.views30) * 100).toFixed(1).replace(".", ",")} %` : "—";
  const tiles = [
    { label: "Derivaciones a WhatsApp (30 días)", value: String(t.orders30), note: `${t.orders} en total` },
    { label: "Conversión aprox. (30 días)", value: conversion, note: "Derivaciones sobre visitas a productos" },
    { label: "Valor de los carritos (30 días)", value: formatPrice(t.cartValue30), note: "Estimado: la venta se cierra por WhatsApp" },
    { label: "Visitas (30 días)", value: String(t.views30), note: "Fichas de producto vistas" },
  ];

  return (
    <div className="space-y-12">
      <div>
        <h1 className="font-display text-5xl font-light text-forest">Resumen</h1>
        <p className="mt-2 max-w-xl text-[15px] text-ink/75">
          Una derivación se cuenta cuando el cliente pasa el carrito y toca «Finalizar pedido por WhatsApp». La venta se concreta en el chat, por eso acá se mide conversión y no ventas. Se cuenta desde que el checkout empezó a guardarlas.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-forest/10 lg:grid-cols-4">
        {tiles.map((x) => (
          <div key={x.label} className="bg-paper p-5">
            <dt className="text-xs uppercase tracking-[0.14em] text-ink/75">{x.label}</dt>
            <dd className="mt-2 font-display text-3xl text-forest lining-nums tabular-nums">{x.value}</dd>
            <dd className="mt-1 text-xs text-ink/75">{x.note}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="h-dia">
        <h2 id="h-dia" className="font-display text-2xl text-forest">
          Derivaciones a WhatsApp por día · últimos 14 días
        </h2>
        <ol className="mt-5 flex h-44 items-end gap-1.5 sm:gap-2" aria-label="Derivaciones a WhatsApp por día">
          {d.perDay.map((x) => (
            <li key={x.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-xs tabular-nums text-ink/75">{x.orders || ""}</span>
              <span
                className={`w-full rounded-t-md ${x.orders ? "bg-olive" : "bg-forest/10"}`}
                style={{ height: `${Math.max(x.orders ? 6 : 2, (x.orders / maxDay) * 100)}%` }}
                title={`${x.orders} derivaciones`}
              />
              <span className="text-[11px] text-ink/75">{dayFmt.format(new Date(x.day))}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-10 md:grid-cols-2">
        <RankList title="Productos más pedidos" empty="Todavía no hay derivaciones." rows={d.topSold.map((r) => [r.name, `${r.units} u.`])} />
        <RankList title="Más vistos · 30 días" empty="Todavía no hay visitas registradas." rows={d.topViewed.map((r) => [r.name, `${r.views}`])} />
      </div>

      <div className="grid gap-10 md:grid-cols-2">
        <RankList title="Productos por categoría" empty="Sin categorías." rows={d.byCategory.map((r) => [r.name, String(r.n)])} />
        <section aria-labelledby="h-rec">
          <h2 id="h-rec" className="font-display text-2xl text-forest">
            Últimas derivaciones
          </h2>
          {d.recent.length === 0 ? (
            <p className="mt-4 text-sm text-ink/75">Todavía no hay derivaciones registradas.</p>
          ) : (
            <ul className="mt-4 divide-y divide-forest/10 border-y border-forest/10 text-sm">
              {d.recent.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-3">
                  <span className="min-w-0">
                    <span className="block truncate text-forest">{o.customer_name}</span>
                    <span className="text-xs text-ink/75">
                      {dateTimeFmt.format(o.created_at)} · {deliveryName(o.delivery)}
                    </span>
                  </span>
                  <span className="tabular-nums text-forest">{formatPrice(o.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function RankList({ title, rows, empty }: { title: string; rows: string[][]; empty: string }) {
  const id = `h-${title.replace(/\W+/g, "-")}`;
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="font-display text-2xl text-forest">
        {title}
      </h2>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-ink/75">{empty}</p>
      ) : (
        <ul className="mt-4 divide-y divide-forest/10 border-y border-forest/10 text-sm">
          {rows.map(([a, b]) => (
            <li key={a} className="flex items-center justify-between gap-3 py-3">
              <span className="truncate text-forest">{a}</span>
              <span className="tabular-nums text-ink/75">{b}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
