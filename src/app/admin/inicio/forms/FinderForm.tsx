"use client";

import { useState } from "react";
import { LIMITS, type FinderData } from "@/lib/home/sections";
import { SectionFormShell, TextField } from "./ui";

export default function FinderForm({ data: initial }: { data: FinderData }) {
  const [d, setD] = useState(initial);
  return (
    <SectionFormShell id="recomendador" data={d}>
      <TextField
        label="Título"
        value={d.title}
        onChange={(title) => setD((x) => ({ ...x, title }))}
        max={LIMITS.title}
        help="Lo que pongas entre *asteriscos* sale en itálica."
      />
      <TextField label="Texto (opcional)" value={d.text} onChange={(text) => setD((x) => ({ ...x, text }))} max={200} multiline />
      <p className="text-sm text-ink/75">
        Las plantas que recomienda se eligen en cada producto, en «Ambiente ideal». Si ninguna lo tiene cargado, esta sección no se muestra.
      </p>
    </SectionFormShell>
  );
}
