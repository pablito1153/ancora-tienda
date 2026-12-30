"use client";

import { useState } from "react";
import ImageField from "../../ImageField";
import { LIMITS, type CategoriesData } from "@/lib/home/sections";
import { moveItem, MoveButtons, SectionFormShell, TextField } from "./ui";

type Cat = { id: string; name: string; image: string };

export default function CategoriesForm({ data: initial, categories }: { data: CategoriesData; categories: Cat[] }) {
  const [d, setD] = useState(initial);
  const [cats, setCats] = useState(categories);

  return (
    <SectionFormShell id="categorias" data={d} extra={{ categories: cats.map(({ id, image }) => ({ id, image })) }}>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Título" value={d.title} onChange={(v) => setD({ ...d, title: v })} max={LIMITS.title} />
        <TextField label="Texto del link" value={d.linkLabel} onChange={(v) => setD({ ...d, linkLabel: v })} max={LIMITS.short} />
      </div>

      <fieldset>
        <legend className="mb-1 font-display text-2xl text-forest">Categorías</legend>
        <p className="mb-5 text-sm text-ink/75">El orden y las fotos valen para todo el sitio: también cambian en la tienda.</p>
        <ol className="divide-y divide-forest/10 border-y border-forest/10">
          {cats.map((c, i) => (
            <li key={c.id} className="flex flex-wrap items-start gap-4 py-5">
              <MoveButtons label={c.name} first={i === 0} last={i === cats.length - 1} onMove={(dir) => setCats((x) => moveItem(x, i, dir))} />
              <div className="min-w-0 flex-1 basis-64">
                <ImageField
                  label={c.name}
                  value={c.image}
                  onChange={(v) => setCats((x) => x.map((y) => (y.id === c.id ? { ...y, image: v } : y)))}
                />
              </div>
            </li>
          ))}
        </ol>
      </fieldset>
    </SectionFormShell>
  );
}
