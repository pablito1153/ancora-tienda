"use client";

import { useActionState, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { moveItem } from "@/lib/home/list";
import type { DeliveryMethod, PaymentMethod } from "@/lib/shop/totals";
import { fieldCls, labelCls, MoveButtons } from "../inicio/forms/ui";
import SaveBar from "../SaveBar";
import { saveDeliveries, savePayments, type SaveState } from "./actions";

type Base = { key: string; id: number | null; name: string; description: string; active: boolean };
type PayRow = Base & { kind: "none" | "discount" | "surcharge"; pct: string };
type DelRow = Base & { cost: "free" | "fixed" | "quote"; price: string; freeFrom: string; needsAddress: boolean };

let n = 0;
const newBase = (): Base => ({ key: `n${++n}`, id: null, name: "", description: "", active: true });

function MethodList<T extends Base>({
  action,
  initial,
  create,
  addLabel,
  placeholder,
  extra,
}: {
  action: (prev: SaveState, f: FormData) => Promise<SaveState>;
  initial: T[];
  create: () => T;
  addLabel: string;
  placeholder: string;
  extra: (row: T, set: (patch: Partial<T>) => void) => React.ReactNode;
}) {
  const [state, submit, pending] = useActionState(action, undefined);
  const [rows, setRows] = useState(initial);
  const set = (key: string, patch: Partial<T>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  return (
    <form action={submit}>
      <input type="hidden" name="items" value={JSON.stringify(rows)} />
      {rows.length === 0 && <p className="rounded-2xl border border-dashed border-forest/20 p-5 text-sm text-ink/75">Todavía no cargaste ninguno.</p>}
      <ol className="space-y-4">
        {rows.map((r, i) => (
          <li key={r.key} className={`rounded-3xl border border-forest/15 p-4 sm:p-5 ${r.active ? "" : "bg-forest/[0.03]"}`}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={labelCls}>Nombre</span>
                <input value={r.name} maxLength={60} onChange={(e) => set(r.key, { name: e.target.value } as Partial<T>)} className={fieldCls} placeholder={placeholder} />
              </label>
              <label className="block">
                <span className={labelCls}>Aclaración (opcional)</span>
                <input value={r.description} maxLength={200} onChange={(e) => set(r.key, { description: e.target.value } as Partial<T>)} className={fieldCls} />
              </label>
              {extra(r, (patch) => set(r.key, patch))}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <label className="flex min-h-11 items-center gap-3 text-sm text-forest">
                <input type="checkbox" checked={r.active} onChange={(e) => set(r.key, { active: e.target.checked } as Partial<T>)} className="h-5 w-5 accent-[#303e30]" />
                Visible al finalizar la compra
              </label>
              <div className="flex items-center">
                <MoveButtons label={r.name || `fila ${i + 1}`} first={i === 0} last={i === rows.length - 1} onMove={(dir) => setRows((rs) => moveItem(rs, i, dir))} />
                <button
                  type="button"
                  onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}
                  aria-label={`Quitar ${r.name || `fila ${i + 1}`}`}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-clay-ink transition hover:bg-clay/20"
                >
                  <Trash2 size={17} aria-hidden />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setRows((rs) => [...rs, create()])} className="mt-3 flex min-h-11 items-center gap-2 rounded-full px-4 text-sm text-forest transition hover:bg-forest/5">
        <Plus size={15} aria-hidden /> {addLabel}
      </button>
      <SaveBar state={state} pending={pending} />
    </form>
  );
}

export function PaymentsForm({ items }: { items: PaymentMethod[] }) {
  return (
    <MethodList<PayRow>
      action={savePayments}
      addLabel="Agregar medio de pago"
      placeholder="Ej: Transferencia"
      initial={items.map((p) => ({
        key: String(p.id),
        id: p.id,
        name: p.name,
        description: p.description,
        active: p.active,
        kind: p.adjustPct < 0 ? "discount" : p.adjustPct > 0 ? "surcharge" : "none",
        pct: p.adjustPct ? String(Math.abs(p.adjustPct)) : "",
      }))}
      create={() => ({ ...newBase(), kind: "none", pct: "" })}
      extra={(r, set) => (
        <>
          <label className="block">
            <span className={labelCls}>Precio</span>
            <select value={r.kind} onChange={(e) => set({ kind: e.target.value as PayRow["kind"], ...(e.target.value === "none" && { pct: "" }) })} className={fieldCls}>
              <option value="none">Sin cambios</option>
              <option value="discount">Con descuento</option>
              <option value="surcharge">Con recargo</option>
            </select>
          </label>
          {r.kind !== "none" && (
            <label className="block">
              <span className={labelCls}>Porcentaje</span>
              <input value={r.pct} inputMode="numeric" onChange={(e) => set({ pct: e.target.value })} className={fieldCls} placeholder="Ej: 10" />
            </label>
          )}
        </>
      )}
    />
  );
}

export function DeliveriesForm({ items }: { items: DeliveryMethod[] }) {
  return (
    <MethodList<DelRow>
      action={saveDeliveries}
      addLabel="Agregar forma de entrega"
      placeholder="Ej: Envío en Córdoba capital"
      initial={items.map((d) => ({
        key: String(d.id),
        id: d.id,
        name: d.name,
        description: d.description,
        active: d.active,
        cost: d.price === null ? "quote" : d.price === 0 ? "free" : "fixed",
        price: d.price ? String(d.price) : "",
        freeFrom: d.freeFrom != null ? String(d.freeFrom) : "",
        needsAddress: d.needsAddress,
      }))}
      create={() => ({ ...newBase(), cost: "quote", price: "", freeFrom: "", needsAddress: true })}
      extra={(r, set) => (
        <>
          <label className="block">
            <span className={labelCls}>Costo</span>
            <select value={r.cost} onChange={(e) => set({ cost: e.target.value as DelRow["cost"] })} className={fieldCls}>
              <option value="free">Sin cargo</option>
              <option value="fixed">Precio fijo</option>
              <option value="quote">A coordinar</option>
            </select>
          </label>
          {r.cost === "fixed" && (
            <label className="block">
              <span className={labelCls}>Precio</span>
              <input value={r.price} inputMode="numeric" onChange={(e) => set({ price: e.target.value })} className={fieldCls} placeholder="Ej: 3500" />
            </label>
          )}
          {r.cost !== "free" && (
            <label className="block">
              <span className={labelCls}>Gratis desde (opcional)</span>
              <input value={r.freeFrom} inputMode="numeric" onChange={(e) => set({ freeFrom: e.target.value })} className={fieldCls} placeholder="Ej: 80000" />
            </label>
          )}
          <label className="flex min-h-11 items-center gap-3 text-sm text-forest sm:col-span-2">
            <input type="checkbox" checked={r.needsAddress} onChange={(e) => set({ needsAddress: e.target.checked })} className="h-5 w-5 accent-[#303e30]" />
            Pedirle la dirección al cliente
          </label>
        </>
      )}
    />
  );
}
