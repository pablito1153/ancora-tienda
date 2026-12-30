"use client";

import { useState } from "react";
import ImageField from "../../ImageField";
import { LIMITS, type BannerData } from "@/lib/home/sections";
import { SectionFormShell, TextField } from "./ui";

export default function BannerForm({ data: initial }: { data: BannerData }) {
  const [d, setD] = useState(initial);
  const set = <K extends keyof BannerData>(k: K, v: BannerData[K]) => setD((x) => ({ ...x, [k]: v }));

  return (
    <SectionFormShell id="banner" data={d}>
      <TextField
        label="Título"
        value={d.title}
        onChange={(v) => set("title", v)}
        max={LIMITS.title}
        help="Lo que pongas entre *asteriscos* sale en itálica."
      />
      <TextField label="Texto (opcional)" value={d.text} onChange={(v) => set("text", v)} max={200} multiline />
      <TextField label="Botón (lleva a la tienda)" value={d.cta} onChange={(v) => set("cta", v)} max={LIMITS.short} />
      <ImageField label="Foto de fondo" hint="Se oscurece con un velo verde para que el texto se lea." value={d.image} onChange={(v) => set("image", v)} aspect="aspect-[16/9]" />
    </SectionFormShell>
  );
}
