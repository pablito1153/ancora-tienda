"use client";

import { useId, useState } from "react";
import { X } from "lucide-react";
import { LIMITS, MAX_FAVORITES, type FavoritesData } from "@/lib/home/sections";
import { fieldCls, labelCls, moveItem, MoveButtons, SectionFormShell, TextField } from "./ui";

type ProductOption = { slug: string; name: string; image?: string; active: boolean };

export default function FavoritesForm({ data: initial, products }: { data: FavoritesData; products: ProductOption[] }) {
  const [d, setD] = useState(initial);
  const addId = useId();
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const chosen = d.slugs.filter((s) => bySlug.has(s));
  const available = products.filter((p) => p.active && !chosen.includes(p.slug));
  const full = chosen.length >= MAX_FAVORITES;
  const setSlugs = (slugs: string[]) => setD({ ...d, slugs });

  return (
    <SectionFormShell id="favoritas" data={{ ...d, slugs: chosen }}>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Título" value={d.title} onChange={(v) => setD({ ...d, title: v })} max={LIMITS.title} />
        <TextField label="Texto del link" value={d.linkLabel} onChange={(v) => setD({ ...d, linkLabel: v })} max={LIMITS.short} />
      </div>

      <fieldset>
        <legend className="mb-1 font-display text-2xl text-forest">Productos</legend>
        <p className="mb-5 text-sm text-ink/75">
          Hasta {MAX_FAVORITES}, en el orden en que se ven. En pantallas medianas se muestran los primeros 6.
        </p>
        {chosen.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-forest/20 p-5 text-sm text-ink/75">Todavía no elegiste productos.</p>
        ) : (
          <ol className="divide-y divide-forest/10 border-y border-forest/10">
            {chosen.map((slug, i) => {
              const p = bySlug.get(slug)!;
              return (
                <li key={slug} className="flex items-center gap-3 py-3">
                  <MoveButtons label={p.name} first={i === 0} last={i === chosen.length - 1} onMove={(dir) => setSlugs(moveItem(chosen, i, dir))} />
                  <span className="w-6 text-right text-sm tabular-nums text-ink/60">{i + 1}</span>
                  <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-sage-soft">
                    {/* eslint-disable-next-line @next/next/no-img-element -- miniatura del panel */}
                    {p.image && <img src={p.image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-forest">{p.name}</span>
                    {!p.active && <span className="text-xs text-clay-ink">Oculto en la tienda: no se va a mostrar</span>}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSlugs(chosen.filter((s) => s !== slug))}
                    aria-label={`Quitar ${p.name}`}
                    className="flex h-11 w-11 items-center justify-center rounded-full text-clay-ink transition hover:bg-clay/20"
                  >
                    <X size={17} aria-hidden />
                  </button>
                </li>
              );
            })}
          </ol>
        )}

        <div className="mt-5 max-w-md">
          <label htmlFor={addId} className={labelCls}>
            Agregar producto
          </label>
          <select
            id={addId}
            value=""
            disabled={full || available.length === 0}
            onChange={(e) => e.target.value && setSlugs([...chosen, e.target.value])}
            className={`${fieldCls} disabled:opacity-60`}
          >
            <option value="">{full ? `Máximo ${MAX_FAVORITES}: quitá uno para agregar otro` : "Elegí un producto…"}</option>
            {available.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </fieldset>
    </SectionFormShell>
  );
}
