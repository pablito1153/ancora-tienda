import { notFound, redirect } from "next/navigation";
import { canManageRole } from "@/lib/auth/roles";
import { assertAdminPage } from "@/lib/auth/admin";
import { getUser } from "@/lib/users";
import UserForm from "../UserForm";

export default async function EditUser({ params }: PageProps<"/admin/usuarios/[id]">) {
  const me = await assertAdminPage();
  const { id } = await params;
  const user = await getUser(id);
  if (!user) notFound();
  if (!canManageRole(me.role, user.role)) redirect("/admin/usuarios");
  return (
    <div>
      <h1 className="font-display text-5xl font-light text-forest">Editar usuario</h1>
      <p className="mb-8 mt-2 text-[15px] text-ink/75">{user.email}</p>
      <UserForm key={user.id} user={{ id: user.id, name: user.name, email: user.email, role: user.role }} isSelf={user.id === me.id} viewerRole={me.role} />
    </div>
  );
}
