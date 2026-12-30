"use client";

/** Botón de guardar para pantallas que no redirigen: avisa cuando quedó guardado. */
export default function SaveBar({ state, pending }: { state?: { error?: string; savedAt?: number }; pending: boolean }) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-4">
      <button type="submit" disabled={pending} className="flex min-h-12 items-center rounded-full bg-forest px-8 text-[15px] text-paper transition hover:bg-olive disabled:opacity-60">
        {pending ? "Guardando…" : "Guardar cambios"}
      </button>
      <p role="status" className="text-sm text-olive">
        {!pending && state?.savedAt ? "Guardado. Ya se ve en la tienda." : ""}
      </p>
      <p role="alert" className="text-sm text-clay-ink">
        {!pending && state?.error}
      </p>
    </div>
  );
}
