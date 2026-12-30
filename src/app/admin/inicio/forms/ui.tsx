"use client";

import Link from "next/link";
import { useActionState, useId } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { SectionId } from "@/lib/home/sections";
import { saveSection } from "../actions";

export { moveItem } from "@/lib/home/list";

export const labelCls = "mb-1.5 block text-xs uppercase tracking-[0.18em] text-ink/75";
export const fieldCls =
  "min-h-12 w-full rounded-2xl border border-forest/15 bg-paper px-4 text-[15px] text-ink outline-none transition placeholder:text-ink/65 focus:border-forest focus:ring-2 focus:ring-forest/20";

/** Campo de texto controlado con contador de caracteres. No tiene `name`: el formulario manda todo como JSON. */
export function TextField({
  label,
  value,
  onChange,
  max,
  multiline = false,
  help,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  max: number;
  multiline?: boolean;
  help?: string;
}) {
  const id = useId();
  const over = value.length > max;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className={labelCls}>
          {label}
        </label>
        <span className={`text-xs tabular-nums ${over ? "text-clay-ink" : "text-ink/60"}`} aria-live="polite">
          {value.length}/{max}
        </span>
      </div>
      {multiline ? (
        <textarea id={id} rows={4} value={value} onChange={(e) => onChange(e.target.value)} className={`${fieldCls} py-3`} aria-invalid={over} />
      ) : (
        <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={fieldCls} aria-invalid={over} />
      )}
      {help && <p className="mt-1.5 text-xs text-ink/75">{help}</p>}
    </div>
  );
}

export function MoveButtons({ label, onMove, first, last }: { label: string; onMove: (dir: -1 | 1) => void; first: boolean; last: boolean }) {
  const cls = "flex h-11 w-11 items-center justify-center rounded-full text-forest transition hover:bg-forest/5 disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div className="flex shrink-0">
      <button type="button" disabled={first} onClick={() => onMove(-1)} aria-label={`Subir ${label}`} className={cls}>
        <ArrowUp size={17} aria-hidden />
      </button>
      <button type="button" disabled={last} onClick={() => onMove(1)} aria-label={`Bajar ${label}`} className={cls}>
        <ArrowDown size={17} aria-hidden />
      </button>
    </div>
  );
}

/** Formulario de una sección: manda `data` (y `extra`, si hay) como JSON a saveSection. */
export function SectionFormShell({
  id,
  data,
  extra,
  children,
}: {
  id: SectionId;
  data: unknown;
  extra?: Record<string, unknown>;
  children: React.ReactNode;
}) {
  const [state, action, pending] = useActionState(saveSection.bind(null, id), undefined);
  return (
    <form action={action} className="max-w-3xl space-y-8">
      <input type="hidden" name="data" value={JSON.stringify(data)} />
      {extra && Object.entries(extra).map(([k, v]) => <input key={k} type="hidden" name={k} value={JSON.stringify(v)} />)}
      {children}
      <p role="alert" className="min-h-5 text-sm text-clay-ink">
        {state?.error}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="flex min-h-12 items-center rounded-full bg-forest px-8 text-[15px] text-paper transition hover:bg-olive disabled:opacity-60"
        >
          {pending ? "Guardando…" : "Guardar cambios"}
        </button>
        <Link href="/admin/inicio" className="flex min-h-12 items-center rounded-full px-6 text-sm text-forest transition hover:bg-forest/5">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
