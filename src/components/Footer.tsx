import Link from "next/link";
import { Clock, AtSign, Mail, MessageCircle, Phone, Undo2 } from "lucide-react";
import { instagramUrl, type Settings } from "@/lib/shop/settings";
import { HELLO_MESSAGE, REGRET_MESSAGE, isWhatsAppConfigured, whatsappUrl } from "@/lib/whatsapp";
import Logo from "./Logo";

export default function Footer({ settings: s }: { settings: Settings }) {
  const hasWhatsApp = isWhatsAppConfigured(s.whatsapp);
  return (
    <footer id="contacto" className="scroll-mt-20 bg-forest text-sand">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.3fr_1fr_1fr] md:py-20">
        <div>
          <Logo className="w-[250px] text-paper" taglineClassName="text-sage" />
          <p className="mt-6 max-w-xs font-display text-2xl italic leading-snug text-sand/90">{s.tagline}</p>
        </div>

        {s.hours && (
        <div>
          <h2 className="text-xs uppercase tracking-[0.22em] text-sage">Horarios de atención</h2>
          <ul className="mt-5 space-y-4 text-sm text-sand/85">
            <li className="flex gap-3">
              <Clock size={16} className="mt-0.5 shrink-0 text-clay" /> {s.hours}
            </li>
          </ul>
        </div>
        )}

        <div>
          <h2 className="text-xs uppercase tracking-[0.22em] text-sage">Contacto</h2>
          <ul className="mt-5 space-y-4 text-sm text-sand/85">
            {s.phone && (
              <li>
              <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="flex gap-3 transition hover:text-paper">
                <Phone size={16} className="mt-0.5 shrink-0 text-clay" /> {s.phone}
              </a>
            </li>
            )}
            {hasWhatsApp && (
              <li>
              <a
                href={whatsappUrl(s.whatsapp, HELLO_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex gap-3 transition hover:text-paper"
              >
                <MessageCircle size={16} className="mt-0.5 shrink-0 text-clay" /> Escribinos por WhatsApp
              </a>
            </li>
            )}
            {s.email && (
              <li>
              <a href={`mailto:${s.email}`} className="flex gap-3 break-all transition hover:text-paper">
                <Mail size={16} className="mt-0.5 shrink-0 text-clay" /> {s.email}
              </a>
            </li>
            )}
            {s.instagram && (
              <li>
              <a
                href={instagramUrl(s.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex gap-3 transition hover:text-paper"
              >
                <AtSign size={16} className="mt-0.5 shrink-0 text-clay" /> {s.instagram}
              </a>
            </li>
            )}
          </ul>
          {hasWhatsApp && (
            <a
              href={whatsappUrl(s.whatsapp, REGRET_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex min-h-11 items-center gap-2.5 rounded-ctl border border-sand/40 px-4 text-sm text-sand transition hover:border-sand hover:text-paper"
            >
              <Undo2 size={16} strokeWidth={1.6} /> Botón de arrepentimiento
            </a>
          )}
        </div>
      </div>
      <div className="border-t border-sand/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-sand/75 sm:flex-row sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} {s.footerNote}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/tienda" className="hover:text-sand">
              Ir a la tienda
            </Link>
            <span aria-hidden className="hidden text-sand/30 sm:inline">·</span>
            <p>
              Desarrollado por{" "}
              <a
                href="https://trioni.net"
                target="_blank"
                rel="noopener"
                className="border-b border-sand/30 pb-px text-sand/90 transition hover:border-sand hover:text-sand"
              >
                Trioni
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
