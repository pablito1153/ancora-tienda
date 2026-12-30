/**
 * Lo que se ve mientras carga una página del panel: una barra fina arriba (indica que algo
 * está pasando) y la silueta de una página (título, bajada y filas). Lo usan todos los
 * loading.tsx del panel; el header queda fijo porque es parte del layout.
 */
export default function PageSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Cargando…</span>
      <div aria-hidden className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-forest/10">
        <div className="admin-progress h-full w-1/3 bg-olive" />
      </div>
      <div aria-hidden className="motion-safe:animate-pulse">
        <div className="h-12 w-64 max-w-full rounded-ctl bg-forest/10" />
        <div className="mt-4 h-4 w-96 max-w-full rounded-ctl bg-forest/10" />
        <ul className="mt-10 divide-y divide-forest/10 border-y border-forest/10">
          {Array.from({ length: 5 }, (_, i) => (
            <li key={i} className="flex items-center gap-5 py-4">
              <div className="h-16 w-14 shrink-0 rounded-frame bg-forest/10" />
              <div className="flex-1 space-y-2">
                <div className="h-5 w-1/3 rounded-ctl bg-forest/10" />
                <div className="h-3 w-1/4 rounded-ctl bg-forest/10" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
