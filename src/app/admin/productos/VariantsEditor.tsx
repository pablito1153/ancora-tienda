"use client";

import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { MAX_OPTIONS, MAX_VARIANTS, SINGLE_LABEL, type ProductOption } from "@/lib/shop/variants";
import type { Variant } from "@/data/products";
import { fieldCls, labelCls } from "../inicio/forms/ui";

type Value = { key: string; text: string };
type Option = { key: string; name: string; values: Value[] };
type Cell = { id: string; price: string; salePrice: string; stock: string; image: string; active: boolean };
/** Las celdas se guardan por la combinación de claves (no de textos): renombrar un valor no pierde sus precios. */
export type VariantsState = { options: Option[]; cells: Record<string, Cell> };

const EMPTY: Cell = { id: "", price: "", salePrice: "", stock: "", image: "", active: true };
let seq = 0;
const newKey = () => `k${++seq}`;
const join = (keys: string[]) => keys.join("|");
const combos = (options: Option[]): Value[][] => options.reduce<Value[][]>((acc, o) => acc.flatMap((c) => o.values.map((v) => [...c, v])), [[]]);

export function initVariants(options: ProductOption[] = [], variants: Variant[] = []): VariantsState {
  // Claves deterministas (posición) para que servidor y navegador coincidan.
  const opts = options.map((o, i) => ({ key: `o${i}`, name: o.name, values: o.values.map((text, j) => ({ key: `${i}-${j}`, text })) }));
  const cells: Record<string, Cell> = {};
  for (const v of variants) {
    const keys = opts.map((o, i) => o.values.find((x) => x.text === v.values?.[i])?.key ?? "");
    cells[join(keys)] = {
      id: v.id,
      price: v.price ? String(v.price) : "",
      salePrice: v.salePrice != null ? String(v.salePrice) : "",
      stock: v.stock != null ? String(v.stock) : "",
      image: v.image ?? "",
      active: v.active !== false,
    };
  }
  // Una combinación que no está guardada es una que no se vende.
  if (variants.length) for (const c of combos(opts)) cells[join(c.map((v) => v.key))] ??= { ...EMPTY, active: false };
  return { options: opts, cells };
}

export function serializeVariants(s: VariantsState) {
  return {
    options: s.options.map((o) => ({ name: o.name, values: o.values.map((v) => v.text) })),
    variants: combos(s.options).map((c) => ({ ...(s.cells[join(c.map((v) => v.key))] ?? EMPTY), values: c.map((v) => v.text) })),
  };
}

export default function VariantsEditor({ state, onChange, images }: { state: VariantsState; onChange: (s: VariantsState) => void; images: string[] }) {
  const { options, cells } = state;
  const list = combos(options);
  const cell = (k: string) => cells[k] ?? EMPTY;
  const setCell = (k: string, patch: Partial<Cell>) => onChange({ options, cells: { ...cells, [k]: { ...cell(k), ...patch } } });
  const setOption = (key: string, patch: Partial<Option>) => onChange({ cells, options: options.map((o) => (o.key === key ? { ...o, ...patch } : o)) });

  const addOption = () => {
    const value = { key: newKey(), text: "" };
    // Lo ya cargado pasa a ser la combinación con el primer valor de la opción nueva.
    const moved = Object.fromEntries(list.map((c) => c.map((v) => v.key)).map((k) => [join([...k, value.key]), cell(join(k))]));
    onChange({ options: [...options, { key: newKey(), name: options.length ? "" : "Tamaño", values: [value] }], cells: moved });
  };
  const removeOption = (i: number) => {
    const next: Record<string, Cell> = {};
    for (const c of list) {
      const keys = c.map((v) => v.key);
      next[join(keys.filter((_, j) => j !== i))] ??= cell(join(keys));
    }
    onChange({ options: options.filter((_, j) => j !== i), cells: next });
  };

  const [bulk, setBulk] = useState("");
  const applyBulk = () => {
    onChange({ options, cells: Object.fromEntries(list.map((c) => join(c.map((v) => v.key))).map((k) => [k, { ...cell(k), price: bulk }])) });
    setBulk("");
  };
  const small = "min-h-11 w-full rounded-xl border border-forest/15 bg-paper px-3 text-sm text-ink outline-none transition placeholder:text-ink/60 focus:border-forest focus:ring-2 focus:ring-forest/20 disabled:opacity-50";

  return (
    <div className="space-y-6">
      {options.map((o, i) => (
        <div key={o.key} className="rounded-3xl border border-forest/15 p-4 sm:p-5">
          <div className="flex items-end gap-3">
            <label className="block flex-1">
              <span className={labelCls}>Opción {i + 1}</span>
              <input value={o.name} maxLength={40} onChange={(e) => setOption(o.key, { name: e.target.value })} className={fieldCls} placeholder="Ej: Tamaño, Maceta, Color" />
            </label>
            <button type="button" onClick={() => removeOption(i)} aria-label={`Quitar opción ${o.name || i + 1}`} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-clay-ink transition hover:bg-clay/20">
              <Trash2 size={17} aria-hidden />
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {o.values.map((v, j) => (
              <span key={v.key} className="flex items-center rounded-2xl border border-forest/15 bg-paper focus-within:border-forest">
                <input
                  value={v.text}
                  maxLength={40}
                  aria-label={`${o.name || "Opción"}: valor ${j + 1}`}
                  placeholder="Ej: M12"
                  onChange={(e) => setOption(o.key, { values: o.values.map((x) => (x.key === v.key ? { ...x, text: e.target.value } : x)) })}
                  className="h-11 w-36 rounded-2xl bg-transparent pl-4 text-sm text-ink outline-none placeholder:text-ink/60"
                />
                <button
                  type="button"
                  disabled={o.values.length === 1}
                  onClick={() => setOption(o.key, { values: o.values.filter((x) => x.key !== v.key) })}
                  aria-label={`Quitar ${v.text || `valor ${j + 1}`}`}
                  className="flex h-11 w-10 items-center justify-center text-ink/75 hover:text-clay-ink disabled:opacity-30"
                >
                  <X size={15} aria-hidden />
                </button>
              </span>
            ))}
            <button type="button" onClick={() => setOption(o.key, { values: [...o.values, { key: newKey(), text: "" }] })} className="flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm text-forest transition hover:bg-forest/5">
              <Plus size={15} aria-hidden /> Agregar valor
            </button>
          </div>
        </div>
      ))}
      {options.length < MAX_OPTIONS && (
        <button type="button" onClick={addOption} className="flex min-h-11 items-center gap-2 rounded-full border border-forest/30 px-5 text-sm text-forest transition hover:bg-forest/5">
          <Plus size={15} aria-hidden /> {options.length ? "Agregar otra opción" : "Agregar opciones (tamaño, maceta…)"}
        </button>
      )}

      {list.length > MAX_VARIANTS ? (
        <p role="alert" className="text-sm text-clay-ink">
          Son {list.length} combinaciones y el máximo es {MAX_VARIANTS}. Quitá algunos valores.
        </p>
      ) : (
        <div>
          {list.length > 1 && (
            <div className="mb-4 flex flex-wrap items-end gap-2">
              <label className="block w-44">
                <span className={labelCls}>Mismo precio a todas</span>
                <input
                  value={bulk}
                  inputMode="numeric"
                  onChange={(e) => setBulk(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    e.preventDefault(); // que Enter no guarde el producto entero
                    if (bulk) applyBulk();
                  }}
                  className={small}
                />
              </label>
              <button type="button" disabled={!bulk} onClick={applyBulk} className="flex min-h-11 items-center rounded-full px-4 text-sm text-forest transition hover:bg-forest/5 disabled:opacity-40">
                Aplicar
              </button>
            </div>
          )}
          <ul className="divide-y divide-forest/10 border-y border-forest/10">
            {list.map((c) => {
              const k = join(c.map((v) => v.key));
              const d = cell(k);
              const name = c.map((v) => v.text || "…").join(" · ") || SINGLE_LABEL;
              return (
                <li key={k} className="py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[15px] text-forest">{options.length ? name : "Precio y stock"}</p>
                    {options.length > 0 && (
                      <label className="flex min-h-11 items-center gap-2 text-sm text-forest">
                        <input type="checkbox" checked={d.active} onChange={(e) => setCell(k, { active: e.target.checked })} className="h-5 w-5 accent-[#303e30]" />
                        A la venta<span className="sr-only">: {name}</span>
                      </label>
                    )}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {(
                      [
                        ["price", "Precio", "18500"],
                        ["salePrice", "Oferta", "Opcional"],
                        ["stock", "Stock", "Sin control"],
                      ] as const
                    ).map(([field, label, placeholder]) => (
                      <label key={field} className="block">
                        <span className="mb-1 block text-xs text-ink/75">
                          {label}
                          <span className="sr-only"> de {name}</span>
                        </span>
                        <input value={d[field]} disabled={!d.active} inputMode="numeric" placeholder={placeholder} onChange={(e) => setCell(k, { [field]: e.target.value })} className={small} />
                      </label>
                    ))}
                    <label className="block">
                      <span className="mb-1 block text-xs text-ink/75">
                        Foto<span className="sr-only"> de {name}</span>
                      </span>
                      <span className="flex items-center gap-2">
                        {/* eslint-disable-next-line @next/next/no-img-element -- miniatura del panel */}
                        {d.image && <img src={d.image} alt="" className="h-11 w-9 shrink-0 rounded-lg object-cover" />}
                        <select value={d.image} disabled={!d.active || images.length === 0} onChange={(e) => setCell(k, { image: e.target.value })} className={small}>
                          <option value="">General</option>
                          {images.map((src, i) => (
                            <option key={src} value={src}>
                              Foto {i + 1}
                            </option>
                          ))}
                        </select>
                      </span>
                    </label>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-ink/75">
            Con el stock vacío se puede pedir sin límite; en 0 figura «Agotado». El stock baja solo cuando confirmás un pedido. La foto se elige entre las que subas abajo.
          </p>
        </div>
      )}
    </div>
  );
}
