import Link from "next/link";
import { Plus } from "lucide-react";
import { assertAdminPage } from "@/lib/auth/admin";
import { canManageRole, roleLabel } from "@/lib/auth/roles";
import { listUsers } from "@/lib/users";
import UserRowActions from "./UserRowActions";

const fmt = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", year: "numeric" });

export default async function UsersAdmin() {
  const me = await assertAdminPage();
  const users = await listUsers();
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-light text-forest">Usuarios</h1>
          <p className="mt-2 max-w-xl text-[15px] text-ink/75">
            Cuentas con acceso al panel. Administración ve todo; Soporte gestiona productos y usuarios pero no ve ventas ni
            conversiones.
          </p>
        </div>
        <Link
          href="/admin/usuarios/nuevo"
          className="flex min-h-12 items-center gap-2 rounded-full bg-forest px-6 text-sm text-paper transition hover:bg-olive"
        >
          <Plus size={16} aria-hidden /> Nuevo usuario
        </Link>
      </div>
      {users.length === 0 ? (
        <p className="mt-12 text-[15px] text-ink/75">Todavía no hay usuarios registrados.</p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">Usuarios registrados</caption>
            <thead>
              <tr className="border-b border-forest/15 text-xs uppercase tracking-[0.14em] text-ink/75">
                <th scope="col" className="py-3 pr-4 font-normal">Nombre</th>
                <th scope="col" className="py-3 pr-4 font-normal">Email</th>
                <th scope="col" className="py-3 pr-4 font-normal">Rol</th>
                <th scope="col" className="py-3 pr-4 font-normal">Alta</th>
                <th scope="col" className="py-3 font-normal"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4 text-forest">
                    {u.name || "—"}
                    {u.id === me.id && <span className="ml-2 text-xs text-ink/75">(vos)</span>}
                  </td>
                  <td className="py-3 pr-4 text-ink/75">{u.email}</td>
                  <td className="py-3 pr-4">
                    {u.banned ? (
                      <span className="text-clay-ink">Bloqueado</span>
                    ) : u.role === "admin" ? (
                      <span className="rounded-full bg-sage-soft px-3 py-1 text-xs text-forest">{roleLabel(u.role)}</span>
                    ) : u.role ? (
                      <span className="rounded-full border border-forest/20 px-3 py-1 text-xs text-forest">{roleLabel(u.role)}</span>
                    ) : (
                      <span className="text-ink/75">Sin acceso</span>
                    )}
                  </td>
                  <td className="py-3 pr-4 tabular-nums text-ink/75">{fmt.format(u.created)}</td>
                  <td className="py-2">
                    {canManageRole(me.role, u.role) ? (
                      <UserRowActions id={u.id} email={u.email} isSelf={u.id === me.id} />
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
