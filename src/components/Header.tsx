"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, MessageCircle, ShoppingBag, X } from "lucide-react";
import { useCart } from "./CartContext";
import Logo from "./Logo";
import { HELLO_MESSAGE, isWhatsAppConfigured, whatsappUrl } from "@/lib/whatsapp";

const links = [
  { href: "/", label: "Inicio" },
  { href: "/tienda", label: "Tienda" },
  { href: "/encontra-tu-planta", label: "Encontrá tu planta" },
  { href: "/#vivero", label: "El vivero" },
  { href: "/#contacto", label: "Contacto" },
];
// En escritorio: los links a la izquierda del logo y Contacto a la derecha, agrupados
// hacia el centro para dejar las esquinas libres (el potus del hero cuelga arriba a la izquierda).
const RIGHT_HREF = "/#contacto";
const FINDER_HREF = "/encontra-tu-planta";

/** `showAbout`: la sección El vivero del inicio está visible (se configura en el panel). */
export default function Header({ showAbout = true, whatsapp }: { showAbout?: boolean; whatsapp: string }) {
  const waHref = isWhatsAppConfigured(whatsapp) ? whatsappUrl(whatsapp, HELLO_MESSAGE) : null;
  const visibleLinks = links.filter((l) => showAbout || l.href !== "/#vivero");
  const { count, openCart, hydrated } = useCart();
  const pathname = usePathname();
  // The menu is open only for the route it was opened on, so navigating closes it.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menu = menuPath === pathname;
  const setMenu = (fn: (open: boolean) => boolean) => setMenuPath(fn(menu) ? pathname : null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-500 ${
        scrolled
          ? "bg-paper/85 shadow-[0_1px_0_rgba(48,62,48,0.08)] backdrop-blur-md"
          : // Sobre el hero: un velo crema apenas, para que los links se lean sobre las hojas
            "bg-paper/45 shadow-[0_1px_0_rgba(48,62,48,0.05)] backdrop-blur-[6px]"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-8">
        <nav className="hidden flex-1 items-center justify-end gap-6 pr-8 md:flex lg:gap-9 lg:pr-16">
          {visibleLinks.filter((l) => l.href !== RIGHT_HREF).map((l) => (
            // El recomendador entra recién en pantallas anchas; en el resto se llega por el inicio y la tienda.
            <NavLink key={l.href} {...l} active={pathname === l.href} className={l.href === FINDER_HREF ? "hidden min-[1400px]:block" : ""} />
          ))}
        </nav>

        <div className="flex flex-1 md:hidden">
          <button
            className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-forest"
            onClick={() => setMenu((m) => !m)}
            aria-label={menu ? "Cerrar menú" : "Abrir menú"}
          >
            {menu ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        <Link href="/" className="-my-2 py-2 text-forest" aria-label="Ancora, plantines y jardines — inicio">
          <Logo tagline={false} className="w-[118px] sm:w-[148px]" />
        </Link>

        <div className="flex flex-1 items-center justify-end gap-6 md:justify-start md:pl-8 lg:gap-9 lg:pl-16">
          <nav className="hidden items-center gap-6 md:flex lg:gap-9">
            {visibleLinks.filter((l) => l.href === RIGHT_HREF).map((l) => (
              <NavLink key={l.href} {...l} active={false} />
            ))}
          </nav>
          <div className="flex items-center gap-1 md:gap-6 lg:gap-9">
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Escribinos por WhatsApp"
              className="group flex h-11 min-w-11 items-center justify-center gap-2.5 text-forest md:min-w-0"
            >
              <MessageCircle size={19} strokeWidth={1.5} className="md:-mt-0.5 md:size-[18px]" />
              <span className="relative hidden font-display text-[19px] font-medium leading-none after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-forest after:transition-all after:duration-300 group-hover:after:w-full xl:inline">
                WhatsApp
              </span>
            </a>
          )}
          <button
            onClick={openCart}
            className="group relative -mr-2 flex h-11 min-w-11 items-center justify-center gap-2.5 px-2 text-forest md:mr-0 md:px-0"
            aria-label={`Abrir carrito, ${count} productos`}
          >
            <ShoppingBag size={19} strokeWidth={1.5} className="md:-mt-0.5 md:size-[18px]" />
            <span className="hidden font-display text-[19px] font-medium leading-none md:inline">
              <span className="relative after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-forest after:transition-all after:duration-300 group-hover:after:w-full">
                Carrito
              </span>
              {hydrated && count > 0 && (
                <span key={count} className="fade ml-1.5 tabular-nums text-olive">
                  ({count})
                </span>
              )}
            </span>
            {hydrated && count > 0 && (
              <span
                key={count}
                className="fade absolute right-0 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-forest px-1 text-xs font-medium text-paper md:hidden"
              >
                {count}
              </span>
            )}
          </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`grid overflow-hidden bg-paper transition-[grid-template-rows] duration-500 md:hidden ${
          menu ? "grid-rows-[1fr] border-t border-forest/10" : "grid-rows-[0fr]"
        }`}
      >
        <nav className="min-h-0 overflow-hidden">
          <div className="flex flex-col px-5 py-3">
            {visibleLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMenuPath(null)}
                className="border-b border-forest/10 py-4 font-display text-2xl text-forest last:border-0"
              >
                {l.label}
              </Link>
            ))}
            {waHref && (
              <a href={waHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-4 font-display text-2xl text-forest">
                <MessageCircle size={20} strokeWidth={1.5} /> Escribinos por WhatsApp
              </a>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

function NavLink({ href, label, active, className = "" }: { href: string; label: string; active: boolean; className?: string }) {
  return (
    <Link
      href={href}
      className={`${className} relative whitespace-nowrap font-display text-[19px] font-medium leading-none text-forest after:absolute after:-bottom-1 after:left-0 after:h-px after:bg-forest after:transition-all after:duration-300 ${
        active ? "after:w-full" : "after:w-0 hover:after:w-full"
      }`}
    >
      {label}
    </Link>
  );
}
