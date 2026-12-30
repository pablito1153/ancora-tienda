import "server-only";
import { Pool } from "pg";
import { attachDatabasePool } from "@vercel/functions";

// sslmode explícito: evita el cambio de semántica anunciado para pg v9.
const connectionString = () => process.env.DATABASE_URL?.replace(/sslmode=[a-z-]+/, "sslmode=verify-full");

/**
 * En Cloudflare Workers un socket abierto en un request no se puede usar desde otro: un Pool
 * global hace que el segundo request se cuelgue esperando una conexión ajena. Ahí se crea un
 * Pool por request, usando como clave el contexto que OpenNext guarda por request
 * (AsyncLocalStorage detrás de este símbolo). El runtime cierra los sockets al terminar.
 */
const cfContextSymbol = Symbol.for("__cloudflare-context__");
const requestPools = new WeakMap<object, Pool>();

function cloudflareRequestContext(): object | undefined {
  return (globalThis as Record<symbol, object | undefined>)[cfContextSymbol];
}

// En Node (next dev, Vercel/Fluid Compute) sí conviene un Pool compartido entre invocaciones.
const globalForDb = globalThis as unknown as { pgPool?: Pool };

function getPool(): Pool {
  const cfCtx = cloudflareRequestContext();
  if (cfCtx) {
    let pool = requestPools.get(cfCtx);
    if (!pool) {
      // idleTimeoutMillis 0: sin timers que sobrevivan al request.
      pool = new Pool({ connectionString: connectionString(), max: 5, idleTimeoutMillis: 0 });
      requestPools.set(cfCtx, pool);
    }
    return pool;
  }
  if (!globalForDb.pgPool) {
    globalForDb.pgPool = new Pool({ connectionString: connectionString(), max: 10 });
    attachDatabasePool(globalForDb.pgPool);
  }
  return globalForDb.pgPool;
}

/** Misma interfaz que un Pool de pg; resuelve el Pool correcto en cada uso. */
export const db: Pool = new Proxy({} as Pool, {
  get(_target, prop) {
    const pool = getPool();
    const value = Reflect.get(pool, prop, pool);
    return typeof value === "function" ? value.bind(pool) : value;
  },
});
