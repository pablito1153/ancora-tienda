"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

type Result = { error?: string } | void;

/** Acciones de una fila del panel: ordenar, mostrar/ocultar, editar, extras y eliminar con confirmación. */
export default function ItemActions({
  name,
  active,
  editHref,
  first,
  last,
  onMove,
  onToggle,
  onDelete,
  onDuplicate,
}: {
  name: string;
  active: boolean;
  editHref: string;
  first: boolean;
  last: boolean;
  onMove: (dir: -1 | 1) => Promise<Result>;
  onToggle: (active: boolean) => Promise<Result>;
  onDelete: () => Promise<Result>;
  onDuplicate?: () => Promise<Result>;
}) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const run = (fn: () => Promise<Result>) =>
    start(async () => {
      setError("");
      const res = await fn();
      setConfirming(false);
      if (res?.error) setError(res.error);
    });

  const btn = "flex min-h-11 items-center rounded-full px-3.5 text-sm transition disabled:opacity-50";
  const icon = "flex h-11 w-9 items-center justify-center rounded-full text-forest transition hover:bg-forest/5 disabled:opacity-30";

  return (
    <div className="flex flex-col items-end">
      {confirming ? (
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label={`Confirmar eliminar ${name}`}>
          <span className="mr-1 text-sm text-clay-ink">¿Eliminar «{name}»?</span>
          <button type="button" disabled={pending} onClick={() => run(onDelete)} className={`${btn} bg-clay-ink text-paper hover:opacity-90`}>
            Sí, eliminar
          </button>
          <button type="button" onClick={() => setConfirming(false)} className={`${btn} text-forest hover:bg-forest/5`}>
            Cancelar
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-0.5" aria-busy={pending}>
          <button type="button" disabled={first || pending} onClick={() => run(() => onMove(-1))} aria-label={`Subir ${name}`} className={icon}>
            <ArrowUp size={17} aria-hidden />
          </button>
          <button type="button" disabled={last || pending} onClick={() => run(() => onMove(1))} aria-label={`Bajar ${name}`} className={icon}>
            <ArrowDown size={17} aria-hidden />
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => onToggle(!active))}
            aria-label={`${active ? "Ocultar" : "Mostrar"} ${name} en la tienda`}
            className={`${btn} border ${active ? "border-olive/40 text-olive" : "border-forest/15 text-ink/75"} hover:bg-forest/5`}
          >
            {active ? "Visible" : "Oculto"}
          </button>
          <Link href={editHref} className={`${btn} text-forest hover:bg-forest/5`}>
            Editar
          </Link>
          {onDuplicate && (
            <button type="button" disabled={pending} onClick={() => run(onDuplicate)} className={`${btn} text-forest hover:bg-forest/5`}>
              Duplicar
            </button>
          )}
          <button type="button" onClick={() => setConfirming(true)} className={`${btn} text-clay-ink hover:bg-clay/20`}>
            Eliminar
          </button>
        </div>
      )}
      <p role="alert" className="max-w-sm text-right text-xs text-clay-ink">
        {error}
      </p>
    </div>
  );
}
