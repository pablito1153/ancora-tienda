import Image from "next/image";
import Plant from "@/components/Plant";
import Reveal from "@/components/Reveal";
import type { AboutData } from "@/lib/home/sections";
import { Emphasis } from "./shared";

export default function AboutSection({ data }: { data: AboutData }) {
  return (
    <section id="vivero" data-stage className="relative scroll-mt-20 overflow-x-clip">
      <Plant
        src="/ambient/monstera-leaf.webp"
        w={700}
        h={758}
        behind
        enter="right"
        exit="right"
        depth={0.14}
        sizes="22vw"
        // Girada para que el tallo entre desde el borde de la pantalla
        imgClassName="-rotate-[78deg]"
        className="-right-[14vw] top-[6%] w-[34vw] max-w-[320px] sm:-right-[8vw] sm:w-[20vw]"
      />
      <Plant
        src="/ambient/calathea.webp"
        w={640}
        h={970}
        behind
        enter="left"
        exit="left"
        depth={0.1}
        sizes="18vw"
        className="-left-[8vw] bottom-[2%] hidden w-[16vw] max-w-[260px] lg:block"
        imgClassName="fade-b"
      />
      <div className="relative z-[1] mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative">
            <div className="arch relative aspect-[4/5] overflow-hidden bg-sage">
              <Image src={data.mainImage} alt={data.mainAlt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-8 -right-2 w-[42%] overflow-hidden rounded-frame border-[6px] border-paper shadow-[0_18px_40px_-16px_rgba(31,42,32,0.45)] sm:-right-6">
              <div className="relative aspect-square">
                <Image src={data.smallImage} alt={data.smallAlt} fill sizes="240px" className="object-cover" />
              </div>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <h2 className="font-display text-[2.6rem] font-light leading-[1.02] text-forest sm:text-6xl">
              <Emphasis text={data.title} />
            </h2>
            <div className="mt-6 max-w-xl space-y-4 text-[15px] leading-relaxed text-ink/75">
              {data.paragraphs.filter((p) => p.trim()).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
