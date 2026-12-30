import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { splitEmphasis } from "@/lib/home/emphasis";

/** Texto con *itálicas* marcadas entre asteriscos. */
export function Emphasis({ text }: { text: string }) {
  return (
    <>
      {splitEmphasis(text).map((s, i) => (s.em ? <em key={i}>{s.text}</em> : s.text))}
    </>
  );
}

export function SectionTitle({ title }: { title: string }) {
  return (
    <div>
      <h2 className="max-w-xl text-balance font-display text-[2rem] font-normal leading-[1.05] text-forest sm:text-[2.6rem]">
        <Emphasis text={title} />
      </h2>
    </div>
  );
}

export function SeeAll({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="group inline-flex shrink-0 items-center gap-1.5 pb-1 text-sm text-forest">
      <span className="border-b border-transparent transition group-hover:border-forest">{label}</span>
      <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

/**
 * Planta recortada que desborda un arco, como en una vidriera. La imagen puede venir del panel
 * con cualquier proporción: el ancho es fijo y la altura sale de la imagen (h-auto).
 */
export function ArchPlant({
  src,
  label,
  href,
  tone,
  className = "",
  tall = false,
}: {
  src: string;
  label: string;
  href: string;
  tone: "arch-sand" | "arch-clay";
  className?: string;
  tall?: boolean;
}) {
  return (
    <Link href={href} aria-label={label} className={`group relative block ${className}`}>
      <div className={`arch ${tone} ${tall ? "aspect-[3/3.55]" : "aspect-[3/3.9]"}`} />
      <Image
        src={src}
        alt=""
        width={tall ? 965 : 820}
        height={tall ? 1014 : 1250}
        sizes="(min-width: 1024px) 26vw, 36vw"
        priority
        className={`pointer-events-none absolute bottom-0 left-1/2 h-auto max-w-none -translate-x-1/2 drop-shadow-[0_18px_18px_rgba(60,40,20,0.22)] transition-transform duration-[1.2s] ease-out group-hover:-translate-y-1 ${
          tall ? "w-[112%]" : "w-[74%]"
        }`}
      />
    </Link>
  );
}
