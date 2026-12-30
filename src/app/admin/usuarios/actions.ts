"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getAuth } from "@/lib/auth/server";
import { isStaffRole, requireStaff } from "@/lib/auth/admin";
import { canManageRole } from "@/lib/auth/roles";
import { countAdmins, createUser, deleteUser, getUser, updateUser, UserError } from "@/lib/users";

export type UserFormState = { error?: string } | undefined;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

async function siteOrigin() {
  const h = await headers();
  return h.get("origin") ?? process.env.SITE_ORIGIN ?? "http://localhost:3000";
}

export async function saveUser(id: string | null, _prev: UserFormState, f: FormData): Promise<UserFormState> {
  const me = await requireStaff();

  const name = str(f, "name");
  const email = str(f, "email").toLowerCase();
  const password = String(f.get("password") ?? "");
  const roleRaw = str(f, "role");
  const role = roleRaw === "none" ? null : roleRaw;

  if (name.length < 2) return { error: "Ingresá el nombre." };
  if (!EMAIL.test(email)) return { error: "Ingresá un email válido." };
  if (role !== null && !isStaffRole(role)) return { error: "Elegí un rol." };
  if ((!id || password) && password.length < MIN_PASSWORD) {
    return { error: `La contraseña tiene que tener al menos ${MIN_PASSWORD} caracteres.` };
  }
  if (!canManageRole(me.role, role)) return { error: "No podés asignar ese rol desde tu usuario." };

  try {
    if (!id) {
      if (!role) return { error: "Elegí un rol para la cuenta nueva." };
      await createUser({ name, email, password, role }, await siteOrigin());
    } else {
      const target = await getUser(id);
      if (!target) return { error: "La cuenta ya no existe." };
      if (!canManageRole(me.role, target.role)) return { error: "Esta cuenta no se puede modificar desde tu usuario." };
      const self = id === me.id;
      if (self && role !== target.role) return { error: "No podés cambiar tu propio rol. Pedíselo a otra persona del equipo." };
      if (target.role === "admin" && role !== "admin" && (await countAdmins()) <= 1) {
        return { error: "Es la única cuenta de administración: creá otra antes de quitarle el rol." };
      }
      const { data } = await getAuth().getSession();
      await updateUser(id, { name, email, role, password: password || undefined }, { keepSessionToken: self ? data?.session.token : undefined });
    }
  } catch (e) {
    if (e instanceof UserError) return { error: e.message };
    console.error("saveUser falló", e);
    return { error: "No se pudo guardar. Probá de nuevo." };
  }

  revalidatePath("/admin/usuarios");
  redirect("/admin/usuarios");
}

export async function removeUser(id: string): Promise<{ error?: string }> {
  const me = await requireStaff();
  if (id === me.id) return { error: "No podés borrar tu propia cuenta." };
  const target = await getUser(id);
  if (!target) return {};
  if (!canManageRole(me.role, target.role)) return { error: "Esta cuenta no se puede borrar desde tu usuario." };
  if (target.role === "admin" && (await countAdmins()) <= 1) {
    return { error: "Es la única cuenta de administración: no se puede borrar." };
  }
  await deleteUser(id);
  revalidatePath("/admin/usuarios");
  return {};
}
