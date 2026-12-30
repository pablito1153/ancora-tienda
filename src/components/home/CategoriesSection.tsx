import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Plant from "@/components/Plant";
import Reveal from "@/components/Reveal";
import type { Category } from "@/data/products";
import type { CategoriesData } from "@/lib/home/sections";
import { SectionTitle, SeeAll } from "./shared";

// Columnas en desktop según cuántas categorías haya, para no dejar una suelta en la última fila.
const COLUMNS: Record<number, string> = {
  1: "lg:grid-cols-3",
  2: "lg:grid-cols-3",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  6: "lg:grid-cols-3",
  7: "lg:grid-cols-4",
  8: "lg:grid-cols-4",
  9: "lg:grid-cols-3",
};

export default function CategoriesSection({ data, categories }: { data: CategoriesData; categories: Category[] }) {
  return (
    <section data-stage className="relative overflow-x-clip">
      <Plant
        src="/ambient/ivy-hanging.webp"
        w={600}
        h={862}
        behind
        sway
        enter="up"
        exit="up"
        sizes="12vw"
        className="-z-[1] -right-[2vw] -top-1 w-[12vw] max-w-[180px] sm:-right-[1vw] sm:w-[6vw] 2xl:w-[9vw]"
      />
      <div className="relative z-[1] mx-auto max-w-7xl px-5 pb-6 pt-14 sm:px-8 sm:pt-20">
        <Reveal className="flex items-end justify-between gap-6">
          <SectionTitle title={data.title} />
          <SeeAll href="/tienda" label={data.linkLabel} />
        </Reveal>
        <div className={`mt-7 grid grid-cols-2 gap-3 sm:gap-4 ${COLUMNS[categories.length] ?? "lg:grid-cols-5"}`}>
          {categories.map((c, i) => {
            // Con cantidad impar, la última ocupa todo el ancho hasta desktop: más baja para no dominar.
            const wide = i === categories.length - 1 && categories.length % 2 === 1;
            return (
              <Reveal key={c.id} delay={i * 60} className={wide ? "col-span-2 lg:col-span-1" : ""}>
                <Link
                  href={`/tienda?categoria=${c.id}`}
                  className={`group relative flex overflow-hidden rounded-frame bg-sand shadow-[0_12px_30px_-20px_rgba(48,62,48,0.5)] ring-1 ring-forest/[0.06] lg:aspect-[4/3] ${
                    wide ? "aspect-[16/8] sm:aspect-[16/6]" : "aspect-[16/11] sm:aspect-[16/10]"
                  }`}
                >
                  {c.image && (
                    <Image
                      src={c.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-[#2b261d]/55 via-[#2b261d]/5 to-transparent" />
                  <span className="relative mt-auto flex w-full items-end justify-between gap-2 p-3.5 text-paper sm:p-4">
                    <span className="font-display text-[1.3rem] leading-[1.05] sm:text-[1.45rem]">{c.name}</span>
                    <ArrowRight
                      size={17}
                      strokeWidth={1.6}
                      className="mb-0.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
