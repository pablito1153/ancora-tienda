"use client";

import { useState } from "react";
import ImageField from "../../ImageField";
import { LIMITS, type Arch, type HeroData } from "@/lib/home/sections";
import { fieldCls, labelCls, SectionFormShell, TextField } from "./ui";

type ProductOption = { slug: string; name: string; active: boolean };
const ARCH_NAMES = ["Arco izquierdo", "Arco del centro (más grande)", "Arco derecho"];

export default function HeroForm({ data: initial, products }: { data: HeroData; products: ProductOption[] }) {
  const [d, setD] = useState(initial);
  const set = <K extends keyof HeroData>(k: K, v: HeroData[K]) => setD((x) => ({ ...x, [k]: v }));
  const setArch = (i: number, patch: Partial<Arch>) =>
    setD((x) => ({ ...x, arches: x.arches.map((a, j) => (j === i ? { ...a, ...patch } : a)) as HeroData["arches"] }));

  return (
    <SectionFormShell id="hero" data={d}>
      <fieldset className="space-y-5">
        <legend className="mb-4 font-display text-2xl text-forest">Textos</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Título, primera línea" value={d.titleLine1} onChange={(v) => set("titleLine1", v)} max={LIMITS.short} />
          <TextField label="Título, segunda línea (en itálica)" value={d.titleLine2} onChange={(v) => set("titleLine2", v)} max={LIMITS.short} />
        </div>
        <TextField label="Bajada" value={d.subtitle} onChange={(v) => set("subtitle", v)} max={160} multiline />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Botón principal (lleva a la tienda)" value={d.primaryCta} onChange={(v) => set("primaryCta", v)} max={LIMITS.short} />
          <TextField
            label="Link secundario (lleva a El vivero)"
            value={d.secondaryCta}
            onChange={(v) => set("secondaryCta", v)}
            max={LIMITS.short}
            help="No se muestra si la sección El vivero está oculta."
          />
        </div>
      </fieldset>

      <ImageField label="Foto de fondo" value={d.background} onChange={(v) => set("background", v)} aspect="aspect-[16/10]" />

      <fieldset className="space-y-8">
        <legend className="mb-1 font-display text-2xl text-forest">Plantas de los arcos</legend>
        <p className="text-sm text-ink/75">
          Cada arco muestra una planta recortada que sobresale por arriba y lleva a la ficha de un producto.
        </p>
        {d.arches.map((a, i) => (
          <div key={i} className="space-y-4 rounded-3xl border border-forest/10 p-5">
            <p className="font-display text-xl text-forest">{ARCH_NAMES[i]}</p>
            <ImageField
              label="Planta recortada"
              hint="Tiene que ser un recorte con fondo transparente (PNG o WebP), con la maceta apoyada abajo."
              value={a.image}
              onChange={(v) => setArch(i, { image: v })}
              cutout
              aspect="aspect-[3/4]"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={`arch-${i}-product`} className={labelCls}>
                  Producto al que lleva
                </label>
                <select
                  id={`arch-${i}-product`}
                  value={a.productSlug}
                  onChange={(e) => {
                    const p = products.find((x) => x.slug === e.target.value);
                    setArch(i, { productSlug: e.target.value, ...(p ? { label: p.name } : {}) });
                  }}
                  className={fieldCls}
                >
                  {!products.some((p) => p.slug === a.productSlug) && <option value={a.productSlug}>Elegí un producto</option>}
                  {products.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.name}
                      {p.active ? "" : " (oculto en la tienda)"}
                    </option>
                  ))}
                </select>
              </div>
              <TextField
                label="Nombre (para lectores de pantalla)"
                value={a.label}
                onChange={(v) => setArch(i, { label: v })}
                max={LIMITS.short}
              />
            </div>
          </div>
        ))}
      </fieldset>
    </SectionFormShell>
  );
}
