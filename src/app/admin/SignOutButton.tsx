"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

export default function SignOutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        try {
          await authClient.signOut();
        } catch {
          /* la sesión ya no existe: se sigue al login igual */
        }
        router.push("/auth/sign-in");
        router.refresh();
      }}
      className="min-h-11 rounded-full border border-forest px-6 text-sm text-forest transition hover:bg-forest hover:text-paper"
    >
      Cerrar sesión
    </button>
  );
}
