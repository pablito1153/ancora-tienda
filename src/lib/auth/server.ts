import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";

type NeonAuth = ReturnType<typeof createNeonAuth>;
let instance: NeonAuth | undefined;

/**
 * Se crea al primer uso y no al importar el módulo: `next build` importa las rutas para
 * recolectar su configuración y, si esto corriera ahí, el build exigiría los secretos
 * (NEON_AUTH_COOKIE_SECRET) aunque el host solo los exponga en runtime.
 */
export function getAuth(): NeonAuth {
  return (instance ??= createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL!,
    cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
  }));
}
