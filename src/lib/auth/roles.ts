/**
 * Roles del panel (tabla staff_roles). Archivo sin "server-only" para que los formularios del
 * cliente puedan mostrar las opciones.
 * - admin: ve todo, incluidos ventas, conversiones y valor de los carritos. Gestiona todas las cuentas.
 * - total: cuenta de mantenimiento de Trioni. Todo el panel menos los números de ventas y las
 *   cuentas de Administración. Administración puede quitarle el acceso o borrarla.
 * - soporte: todo el panel menos los números de ventas; de las cuentas, solo las de Soporte.
 */
export type StaffRole = "total" | "admin" | "soporte";

export const ROLES: { value: StaffRole; label: string; help: string }[] = [
  { value: "admin", label: "Administración", help: "Ve todo el panel, incluidas ventas y conversiones, y gestiona todas las cuentas." },
  { value: "soporte", label: "Soporte", help: "Gestiona la tienda y las cuentas de Soporte, sin ver números de ventas." },
  { value: "total", label: "Mantenimiento (Trioni)", help: "Cuenta de Trioni para mantener el sitio. Gestiona todo menos las ventas y las cuentas de Administración, que puede quitarle el acceso." },
];

export const roleLabel = (r: StaffRole) => ROLES.find((x) => x.value === r)!.label;
export const isStaffRole = (r: unknown): r is StaffRole => r === "total" || r === "admin" || r === "soporte";

/** Solo Administración ve ventas, conversiones y valor de carritos. */
export const canSeeSales = (r: StaffRole) => r === "admin";

/**
 * Quién puede tocar (editar, borrar, asignar) una cuenta con el rol `target`. Nadie gestiona un rol
 * con más permisos que el suyo: si no, podría cambiarle la contraseña o crear una cuenta así y usarla.
 */
export function canManageRole(viewer: StaffRole, target: StaffRole | null) {
  if (viewer === "admin") return true;
  if (target === "admin") return false;
  return target !== "total" || viewer === "total";
}
