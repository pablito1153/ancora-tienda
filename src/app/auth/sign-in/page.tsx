"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import PasswordInput from "@/components/PasswordInput";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({ email, password });
      if (error) throw error;
    } catch {
      // El SDK puede devolver { error } o lanzar la excepción HTTP: se tratan igual.
      setLoading(false);
      setError("Email o contraseña incorrectos.");
      return;
    }
    setLoading(false);
    router.push("/admin");
    router.refresh();
  };

  const field =
    "h-12 w-full rounded-ctl border border-forest/15 bg-paper px-4 text-[15px] text-ink outline-none transition placeholder:text-ink/65 focus:border-forest focus:ring-2 focus:ring-forest/20";

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-5 py-16">
      <h1 className="font-display text-5xl font-light text-forest">Ingresar</h1>
      <p className="mt-2 text-[15px] text-ink/75">Acceso al panel de administración de Ancora.</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-ink/75">Email</span>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={field}
          />
        </label>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-ink/75">
            Contraseña
          </label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={field}
          />
        </div>
        <p role="alert" className="min-h-5 text-sm text-clay-ink">
          {error}
        </p>
        <button
          type="submit"
          disabled={loading}
          className="flex h-14 w-full items-center justify-center rounded-ctl bg-forest text-[15px] text-paper transition hover:bg-olive disabled:opacity-60"
        >
          {loading ? "Ingresando…" : "Ingresar"}
        </button>
      </form>
    </div>
  );
}
