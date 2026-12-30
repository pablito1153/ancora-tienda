"use client";

import Link from "next/link";
import { useActionState } from "react";
import PasswordInput from "@/components/PasswordInput";
import { canManageRole, ROLES, type StaffRole } from "@/lib/auth/roles";
import { saveUser } from "./actions";

const field =
  "min-h-12 w-full rounded-2xl border border-forest/15 bg-paper px-4 text-[15px] text-ink outline-none transition placeholder:text-ink/65 focus:border-forest focus:ring-2 focus:ring-forest/20";
const label = "mb-1.5 block text-xs uppercase tracking-[0.18em] text-ink/75";

export default function UserForm({
  user,
  isSelf = false,
  viewerRole,
}: {
  user?: { id: string; name: string | null; email: string; role: StaffRole | null };
  isSelf?: boolean;
  viewerRole: StaffRole;
}) {
  const [state, action, pending] = useActionState(saveUser.bind(null, user?.id ?? null), undefined);
  const editing = !!user;
  const currentRole = user ? (user.role ?? "none") : "soporte";

  return (
    <form action={action} className="max-w-xl space-y-6">
      <label className="block">
        <span className={label}>Nombre</span>
        <input name="name" required minLength={2} defaultValue={user?.name ?? ""} autoComplete="off" className={field} />
      </label>
      <label className="block">
        <span className={label}>Email</span>
        <input name="email" type="email" required defaultValue={user?.email} autoComplete="off" className={field} />
      </label>
      <div>
        <label htmlFor="user-password" className={label}>
          {editing ? "Contraseña nueva (opcional)" : "Contraseña"}
        </label>
        <PasswordInput
          id="user-password"
          aria-describedby={editing ? "user-password-help" : undefined}
          name="password"
          required={!editing}
          minLength={8}
          autoComplete="new-password"
          placeholder={editing ? "Dejala vacía para no cambiarla" : "Al menos 8 caracteres"}
          className={field}
        />
        {editing && (
          <span id="user-password-help" className="mt-1.5 block text-xs text-ink/75">
            Si la cambiás, se cierran las sesiones abiertas de esta cuenta en otros dispositivos.
          </span>
        )}
      </div>

      <fieldset disabled={isSelf}>
        <legend className={label}>Rol</legend>
        <div className="space-y-2">
          {ROLES.filter((r) => canManageRole(viewerRole, r.value)).map((r) => (
            <label key={r.value} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-forest/15 p-4 has-[:checked]:border-forest has-[:checked]:bg-sage-soft/50">
              <input type="radio" name="role" value={r.value} defaultChecked={currentRole === r.value} className="mt-1 h-4 w-4 accent-[#303e30]" />
              <span>
                <span className="block text-[15px] text-forest">{r.label}</span>
                <span className="block text-sm text-ink/75">{r.help}</span>
              </span>
            </label>
          ))}
          {editing && (
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-forest/15 p-4 has-[:checked]:border-forest has-[:checked]:bg-sage-soft/50">
              <input type="radio" name="role" value="none" defaultChecked={currentRole === "none"} className="mt-1 h-4 w-4 accent-[#303e30]" />
              <span>
                <span className="block text-[15px] text-forest">Sin acceso</span>
                <span className="block text-sm text-ink/75">La cuenta existe pero no puede entrar al panel.</span>
              </span>
            </label>
          )}
        </div>
      </fieldset>
      {/* Un fieldset deshabilitado no envía sus campos: se manda el rol actual aparte. */}
      {isSelf && <input type="hidden" name="role" value={currentRole} />}
      {isSelf && <p className="text-xs text-ink/75">No podés cambiar tu propio rol.</p>}

      <p role="alert" className="min-h-5 text-sm text-clay-ink">
        {state?.error}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="flex min-h-12 items-center rounded-full bg-forest px-8 text-[15px] text-paper transition hover:bg-olive disabled:opacity-60"
        >
          {pending ? "Guardando…" : editing ? "Guardar cambios" : "Crear usuario"}
        </button>
        <Link href="/admin/usuarios" className="flex min-h-12 items-center rounded-full px-6 text-sm text-forest transition hover:bg-forest/5">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
