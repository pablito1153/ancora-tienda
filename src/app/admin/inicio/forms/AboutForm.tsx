"use client";

import { useState } from "react";
import ImageField from "../../ImageField";
import { LIMITS, type AboutData } from "@/lib/home/sections";
import { SectionFormShell, TextField } from "./ui";

export default function AboutForm({ data: initial }: { data: AboutData }) {
  const [d, setD] = useState(initial);
  const set = <K extends keyof AboutData>(k: K, v: AboutData[K]) => setD((x) => ({ ...x, [k]: v }));
  const setParagraph = (i: 0 | 1, v: string) =>
    setD((x) => ({ ...x, paragraphs: (i === 0 ? [v, x.paragraphs[1]] : [x.paragraphs[0], v]) as AboutData["paragraphs"] }));

  return (
    <SectionFormShell id="vivero" data={d}>
      <TextField
        label="Título"
        value={d.title}
        onChange={(v) => set("title", v)}
        max={LIMITS.title}
        help="Lo que pongas entre *asteriscos* sale en itálica. Ej: Un lugar donde las plantas *echan raíces*."
      />
      <TextField label="Primer párrafo" value={d.paragraphs[0]} onChange={(v) => setParagraph(0, v)} max={LIMITS.paragraph} multiline />
      <TextField label="Segundo párrafo (opcional)" value={d.paragraphs[1]} onChange={(v) => setParagraph(1, v)} max={LIMITS.paragraph} multiline />

      <div className="space-y-4 rounded-3xl border border-forest/10 p-5">
        <ImageField label="Foto principal (en el arco)" value={d.mainImage} onChange={(v) => set("mainImage", v)} aspect="aspect-[4/5]" />
        <TextField label="Qué se ve en la foto principal" value={d.mainAlt} onChange={(v) => set("mainAlt", v)} max={160} help="Lo leen quienes usan lector de pantalla, y ayuda a Google." />
      </div>
      <div className="space-y-4 rounded-3xl border border-forest/10 p-5">
        <ImageField label="Foto chica (cuadrada)" value={d.smallImage} onChange={(v) => set("smallImage", v)} aspect="aspect-square" />
        <TextField label="Qué se ve en la foto chica" value={d.smallAlt} onChange={(v) => set("smallAlt", v)} max={160} />
      </div>
    </SectionFormShell>
  );
}
