import { assertAdminPage } from "@/lib/auth/admin";
import UserForm from "../UserForm";

export default async function NewUser() {
  const me = await assertAdminPage();
  return (
    <div>
      <h1 className="mb-8 font-display text-5xl font-light text-forest">Nuevo usuario</h1>
      <UserForm viewerRole={me.role} />
    </div>
  );
}
