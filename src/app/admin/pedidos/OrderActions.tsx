"use client";

import { useState, useTransition } from "react";
import { ORDER_STATUSES } from "@/lib/shop/orders";
import { deleteOrder, setOrderStatus } from "./actions";

export default function OrderActions({ id, status }: { id: number; status: string }) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const run = (fn: () => Promise<{ error?: string }>) =>
    start(async () => {
      const res = await fn();
      setConfirming(false);
      setError(res.error ?? "");
    });
  const btn = "flex min-h-11 items-center rounded-full px-4 text-sm transition disabled:opacity-50";
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" aria-busy={pending}>
        <label>
          <span className="sr-only">Estado del pedido {id}</span>
          <select
            value={status}
            disabled={pending}
            onChange={(e) => run(() => setOrderStatus(id, e.target.value))}
            className="min-h-11 rounded-full border border-forest/20 bg-paper px-4 text-sm text-forest disabled:opacity-50"
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        {confirming ? (
          <>
            <button type="button" disabled={pending} onClick={() => run(() => deleteOrder(id))} className={`${btn} bg-clay-ink text-paper`}>
              Sí, eliminar
            </button>
            <button type="button" onClick={() => setConfirming(false)} className={`${btn} text-forest hover:bg-forest/5`}>
              Cancelar
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} aria-label={`Eliminar pedido ${id}`} className={`${btn} text-clay-ink hover:bg-clay/20`}>
            Eliminar
          </button>
        )}
      </div>
      <p role="alert" className="mt-1 max-w-sm text-xs text-clay-ink">
        {error}
      </p>
    </div>
  );
}
