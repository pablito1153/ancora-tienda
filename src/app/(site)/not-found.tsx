import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { ArchPlant } from "@/components/home/shared";

export default function NotFound() {
  return (
    <section className="relative -mt-16 flex min-h-svh overflow-hidden bg-wall pt-16 sm:-mt-20 sm:pt-20">
      <Image src="/ambient/hero-wall.jpg" alt="" fill sizes="100vw" className="object-cover object-[72%_50%]" />
      <div className="relative mx-auto grid w-full max-w-7xl gap-10 px-5 pt-14 sm:px-8 md:grid-cols-[1.2fr_1fr] md:pt-0">
        <div className="self-center md:pb-16">
          <h1 className="rise font-display text-[2.85rem] leading-none text-ink sm:text-[4.2rem]">
            Esta página <em className="block text-forest">no echó raíces.</em>
          </h1>
          <p className="rise d1 mt-5 max-w-[40ch] text-[15px] leading-relaxed text-ink/80 sm:text-base">
            Puede que el link esté mal o que el producto ya no esté. Buscalo por nombre o mirá toda la tienda.
          </p>
          <form action="/tienda" role="search" className="rise d2 mt-7 flex max-w-md gap-2">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Buscar una planta</span>
              <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/75" />
              <input
                type="search"
                name="q"
                required
                placeholder="Buscar una planta"
                className="h-12 w-full rounded-ctl border border-forest/15 bg-paper pl-11 pr-3 text-base text-ink outline-none placeholder:text-ink/75 focus:border-forest focus:ring-2 focus:ring-forest/20"
              />
            </label>
            <button className="h-12 rounded-ctl bg-forest px-6 text-sm text-paper transition hover:bg-olive">Buscar</button>
          </form>
          <Link href="/tienda" className="rise d3 mt-6 inline-block border-b border-forest/40 pb-1 text-[15px] text-forest transition hover:border-forest">
            Ir a la tienda
          </Link>
        </div>
        <div className="mx-auto w-[58%] max-w-[360px] self-end md:w-full">
          <ArchPlant src="/ambient/plant-zamioculca.webp" label="Ir a la tienda" href="/tienda" tone="arch-clay" />
        </div>
      </div>
    </section>
  );
}
