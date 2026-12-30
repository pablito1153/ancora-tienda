"use client";

import Link from "next/link";
import { useTransition } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { SECTIONS, type SectionId } from "@/lib/home/sections";
import { moveSectionAction, toggleSection } from "./actions";

type Item = { id: SectionId; visible: boolean; summary: string };

export default function SectionList({ items }: { items: Item[] }) {
  const [pending, start] = useTransition();
  const movable = items.filter((s) => SECTIONS[s.id].movable).map((s) => s.id);

  const icon = "flex h-11 w-11 items-center justify-center rounded-full text-forest transition hover:bg-forest/5 disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <ol className="mt-8 divide-y divide-forest/10 border-y border-forest/10" aria-busy={pending}>
      {items.map((s) => {
        const def = SECTIONS[s.id];
        const pos = movable.indexOf(s.id);
        return (
          <li key={s.id} className={`flex flex-wrap items-center gap-x-5 gap-y-3 py-4 ${s.visible ? "" : "opacity-60"}`}>
            <div className="flex shrink-0 items-center">
              <button
                type="button"
                disabled={!def.movable || pos <= 0 || pending}
                onClick={() => start(() => moveSectionAction(s.id, -1))}
                aria-label={`Subir ${def.label}`}
                className={icon}
              >
                <ArrowUp size={17} aria-hidden />
              </button>
              <button
                type="button"
                disabled={!def.movable || pos === movable.length - 1 || pending}
                onClick={() => start(() => moveSectionAction(s.id, 1))}
                aria-label={`Bajar ${def.label}`}
                className={icon}
              >
                <ArrowDown size={17} aria-hidden />
              </button>
            </div>
            <div className="min-w-0 flex-1 basis-56">
              <Link href={`/admin/inicio/${s.id}`} className="font-display text-xl leading-tight text-forest hover:underline">
                {def.label}
              </Link>
              <p className="truncate text-xs text-ink/75">{s.summary}</p>
            </div>
            <div className="flex items-center gap-1">
              {def.movable ? (
                <button
                  type="button"
                  role="switch"
                  aria-checked={s.visible}
                  aria-label={`Mostrar ${def.label} en el inicio`}
                  disabled={pending}
                  onClick={() => start(() => toggleSection(s.id, !s.visible))}
                  className={`flex min-h-11 items-center gap-2.5 rounded-full border px-4 text-sm transition hover:bg-forest/5 disabled:opacity-50 ${
                    s.visible ? "border-olive/40 text-olive" : "border-forest/15 text-ink/75"
                  }`}
                >
                  <span className={`relative h-5 w-9 rounded-full transition ${s.visible ? "bg-olive" : "bg-forest/20"}`} aria-hidden>
                    <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-paper transition-all ${s.visible ? "left-[1.125rem]" : "left-0.5"}`} />
                  </span>
                  {s.visible ? "Visible" : "Oculta"}
                </button>
              ) : (
                <span className="px-4 text-xs text-ink/75">Siempre visible, arriba de todo</span>
              )}
              <Link href={`/admin/inicio/${s.id}`} className="flex min-h-11 items-center rounded-full px-4 text-sm text-forest transition hover:bg-forest/5">
                Editar
              </Link>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
