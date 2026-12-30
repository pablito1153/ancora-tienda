"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { removeUser } from "./actions";

export default function UserRowActions({ id, email, isSelf }: { id: string; email: string; isSelf: boolean }) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  const btn = "flex min-h-11 items-center rounded-full px-4 text-sm transition disabled:opacity-50";

  if (confirming) {
    return (
      <div className="flex flex-wrap items-center justify-end gap-1" role="group" aria-label={`Confirmar borrar ${email}`}>
        <span className="mr-1 text-sm text-clay-ink">¿Borrar la cuenta?</span>
        <button
          disabled={pending}
          onClick={() =>
            start(async () => {
              const res = await removeUser(id);
              setConfirming(false);
              setError(res.error ?? "");
            })
          }
          className={`${btn} bg-clay-ink text-paper hover:opacity-90`}
        >
          Sí, borrar
        </button>
        <button onClick={() => setConfirming(false)} className={`${btn} text-forest hover:bg-forest/5`}>
          Cancelar
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end">
      <div className="flex items-center justify-end gap-1">
        <Link href={`/admin/usuarios/${id}`} className={`${btn} text-forest hover:bg-forest/5`} aria-label={`Editar ${email}`}>
          Editar
        </Link>
        {!isSelf && (
          <button onClick={() => setConfirming(true)} className={`${btn} text-clay-ink hover:bg-clay/20`} aria-label={`Borrar ${email}`}>
            Borrar
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-clay-ink">
          {error}
        </p>
      )}
    </div>
  );
}
