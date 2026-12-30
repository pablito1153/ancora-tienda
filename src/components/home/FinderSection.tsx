import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Plant from "@/components/Plant";
import Reveal from "@/components/Reveal";
import type { FinderData } from "@/lib/home/sections";
import { QUESTIONS } from "@/lib/plants/finder";
import { Emphasis } from "./shared";

/** Invita al recomendador con su primera pregunta: tocar una opción ya la deja respondida. */
export default function FinderSection({ data }: { data: FinderData }) {
  const first = QUESTIONS[0];
  return (
    <section data-stage className="relative mt-14 overflow-hidden bg-sage-soft sm:mt-20">
      <Plant
        src="/ambient/plant-zamioculca.webp"
        w={820}
        h={1250}
        behind
        enter="right"
        exit="right"
        sizes="260px"
        className="bottom-0 right-[7vw] hidden w-[230px] lg:block"
      />
      <div className="relative z-[1] mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <Reveal className="max-w-2xl">
          <h2 className="text-balance font-display text-[2rem] leading-[1.05] text-forest sm:text-[2.6rem]">
            <Emphasis text={data.title} />
          </h2>
          {data.text && <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-ink/80">{data.text}</p>}
          <p className="mt-8 text-[15px] text-forest">{first.title}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {first.options.map((o) => (
              <Link
                key={o.id}
                href={`/encontra-tu-planta?${first.id}=${o.id}`}
                className="group flex items-center justify-between gap-3 rounded-ctl border border-forest/20 bg-paper px-5 py-4 text-forest transition hover:border-forest"
              >
                <span>
                  <span className="block text-[15px]">{o.label}</span>
                  <span className="block text-xs text-ink/75">{o.hint}</span>
                </span>
                <ArrowRight size={17} strokeWidth={1.6} className="shrink-0 transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
