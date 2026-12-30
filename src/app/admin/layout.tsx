import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSessionUser, getStaffRole } from "@/lib/auth/admin";
import { roleLabel } from "@/lib/auth/roles";
import Logo from "@/components/Logo";
import AdminNav from "./AdminNav";
import SignOutButton from "./SignOutButton";

export const metadata = { title: "Panel", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const user = await getSessionUser();
  if (!user) redirect("/auth/sign-in");

  const role = await getStaffRole(user.id);
  if (!role) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 text-center">
        <h1 className="font-display text-4xl text-forest">Sin acceso al panel</h1>
        <p className="mt-3 text-[15px] text-ink/75">
          Ingresaste como {user.email}, pero esa cuenta no tiene permisos para el panel.
        </p>
        <div className="mt-6 flex justify-center">
          <SignOutButton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-forest/10 bg-cream">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-2 px-5 py-3 sm:px-8">
          <div className="flex items-center gap-3 text-forest">
            <Logo tagline={false} className="w-[100px]" />
            <span className="text-xs uppercase tracking-[0.2em] text-ink/75">Panel</span>
          </div>
          <AdminNav role={role} />
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-xs text-ink/75 md:inline">
              {user.email} · {roleLabel(role)}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">{children}</main>
    </div>
  );
}
