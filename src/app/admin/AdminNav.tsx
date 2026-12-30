"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";
import type { StaffRole } from "@/lib/auth/roles";

const items = [
  { href: "/admin", label: "Resumen", only: "admin" },
  { href: "/admin/pedidos", label: "Pedidos", only: "admin" },
  { href: "/admin/inicio", label: "Inicio" },
  { href: "/admin/productos", label: "Productos" },
  { href: "/admin/categorias", label: "Categorías" },
  { href: "/admin/ventas", label: "Pagos y envíos" },
  { href: "/admin/ajustes", label: "Ajustes" },
  { href: "/admin/usuarios", label: "Usuarios" },
];

export default function AdminNav({ role }: { role: StaffRole }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  return (
    <nav aria-label="Panel" className="flex flex-wrap items-center gap-1">
      {items.filter((it) => !it.only || it.only === role).map((it) => (
        <Link
          key={it.href}
          href={it.href}
          aria-current={isActive(it.href) ? "page" : undefined}
          className={`flex min-h-11 items-center rounded-full px-4 text-sm transition ${
            isActive(it.href) ? "bg-forest text-paper" : "text-forest hover:bg-forest/5"
          }`}
        >
          {it.label}
        </Link>
      ))}
      <Link
        href="/"
        target="_blank"
        className="flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm text-forest transition hover:bg-forest/5"
      >
        Ver tienda <ExternalLink size={13} aria-hidden />
      </Link>
    </nav>
  );
}
