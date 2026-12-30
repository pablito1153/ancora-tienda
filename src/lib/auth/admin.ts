import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { getAuth } from "./server";

import { isStaffRole, type StaffRole } from "./roles";

export { isStaffRole, type StaffRole };

/**
 * Cualquiera puede crear una cuenta en Neon Auth, así que tener sesión NO alcanza para entrar
 * al panel: la cuenta tiene que tener una fila en staff_roles (ver roles.ts). El rol se lee de
 * la base en cada request, así que quitar o cambiar un rol corta el acceso al instante.
 */
// cache(): el layout y la página del panel piden sesión y rol en el mismo request; así se
// resuelven una sola vez (una consulta a staff_roles en vez de dos). Dura solo ese request.
export const getSessionUser = cache(async () => {
  const { data: session } = await getAuth().getSession();
  return session?.user ?? null;
});

export const getStaffRole = cache(async (userId: string): Promise<StaffRole | null> => {
  const { rows } = await db.query<{ role: StaffRole }>("select role from staff_roles where user_id = $1", [userId]);
  return rows[0]?.role ?? null;
});

/** Devuelve el usuario con su rol si puede entrar al panel; null en cualquier otro caso. */
export async function getStaffSession() {
  const user = await getSessionUser();
  if (!user) return null;
  const role = await getStaffRole(user.id);
  return role ? { ...user, role } : null;
}

/** Para server actions: corta con error si quien llama no es del equipo (o no tiene el rol pedido). */
export async function requireStaff(only?: StaffRole) {
  const user = await getStaffSession();
  if (!user || (only && user.role !== only)) throw new Error("No autorizado");
  return user;
}

/**
 * Cada página del panel DEBE llamar esto antes de leer datos. El layout solo oculta la
 * interfaz: las páginas se ejecutan igual y sin esta llamada enviarían sus datos a
 * cualquier usuario con sesión. Con `only`, quien no tenga ese rol va a productos.
 */
export async function assertAdminPage(only?: StaffRole) {
  await connection(); // siempre dinámico: nunca se prerenderiza con datos del panel
  const user = await getStaffSession();
  if (!user) notFound();
  if (only && user.role !== only) redirect("/admin/productos");
  return user;
}
