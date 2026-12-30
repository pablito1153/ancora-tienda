import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Plant from "@/components/Plant";
import { archHref, type HeroData } from "@/lib/home/sections";
import { ArchPlant } from "./shared";

const ARCH_LAYOUT = [
  { tone: "arch-sand", className: "rise d2", tall: false },
  { tone: "arch-clay", className: "rise d3", tall: true },
  { tone: "arch-sand", className: "rise d4", tall: false },
] as const;

export default function HeroSection({
  data,
  productSlugs,
  showAboutLink,
}: {
  data: HeroData;
  productSlugs: Set<string>;
  showAboutLink: boolean;
}) {
  return (
    // En desktop ocupa la pantalla entera. Sin z-index propio, así el potus puede pasar por delante del navbar
    <section className="relative -mt-16 flex flex-col overflow-hidden bg-wall pt-16 sm:-mt-20 sm:pt-20 md:min-h-svh">
      {/* Pared con luz de ventana: la escena entera vive sobre esta foto */}
      <Image src={data.background} alt="" fill priority sizes="100vw" className="object-cover object-[72%_50%]" />
      {/* Potus colgando desde el borde superior izquierdo; en desktop por delante del navbar (z-40) y detrás del carrito (z-50) */}
      <Plant
        src="/ambient/hanging-pothos.webp"
        w={760}
        h={1008}
        priority
        sway
        depth={-0.22}
        exit="up"
        sizes="(min-width: 1024px) 22vw, 30vw"
        className="-left-[7vw] top-14 z-[1] w-[30vw] max-w-[360px] sm:-left-[2vw] sm:top-0 sm:w-[22vw] md:z-[45] md:w-[18vw] lg:w-[19vw]"
        imgClassName="fade-t-mobile"
      />

      <div className="relative z-[2] mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-5 sm:px-8">
        <div className="pt-[18vw] text-center sm:pt-10 lg:pt-[clamp(3rem,calc(100svh-980px),6rem)]">
          <h1 className="rise mx-auto max-w-4xl text-balance font-display text-[2.85rem] font-normal leading-[0.98] text-ink sm:text-[4.2rem] lg:text-[4.75rem]">
            {data.titleLine1}
            <span className="block italic text-forest">{data.titleLine2}</span>
          </h1>
          <p className="rise d1 mx-auto mt-5 max-w-[34ch] text-[15px] leading-relaxed text-ink/80 sm:text-base">{data.subtitle}</p>
          <div className="rise d2 mt-7 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-7">
            <Link
              href="/tienda"
              className="group inline-flex items-center gap-2.5 rounded-ctl bg-forest px-8 py-4 text-[15px] tracking-wide text-paper shadow-[0_10px_24px_-14px_rgba(31,42,32,0.7)] transition hover:bg-olive"
            >
              {data.primaryCta}
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
            {showAboutLink && (
              <Link href="/#vivero" className="border-b border-forest/40 pb-1 text-[15px] text-forest transition hover:border-forest">
                {data.secondaryCta}
              </Link>
            )}
          </div>
        </div>

        {/* Arcos con las plantas de la casa */}
        <div className="relative mx-auto mt-12 grid w-full max-w-[clamp(540px,calc((100svh-460px)*2.1),1200px)] grid-cols-[1fr_1.3fr_1fr] items-end gap-2.5 sm:gap-4">
          {data.arches.map((a, i) => (
            <ArchPlant
              key={i}
              src={a.image}
              label={a.label}
              href={archHref(a.productSlug, productSlugs)}
              tone={ARCH_LAYOUT[i].tone}
              className={ARCH_LAYOUT[i].className}
              tall={ARCH_LAYOUT[i].tall}
            />
          ))}
        </div>
      </div>

      {/* Hojas desenfocadas en primer plano: se hunden al scrollear para no despegarse del borde del hero */}
      <Plant
        src="/ambient/blur-left.webp"
        w={640}
        h={906}
        depth={-0.15}
        exit="left"
        sizes="20vw"
        className="-bottom-[6%] -left-[9vw] z-[3] w-[30vw] max-w-[330px] sm:-left-[4vw] sm:w-[19vw]"
      />
      <Plant
        src="/ambient/blur-right.webp"
        w={640}
        h={927}
        depth={-0.15}
        exit="right"
        sizes="20vw"
        className="-bottom-[3%] -right-[10vw] z-[3] hidden w-[22vw] max-w-[360px] sm:block sm:-right-[5vw]"
      />
    </section>
  );
}
