import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import type { BannerData } from "@/lib/home/sections";
import { Emphasis } from "./shared";

export default function BannerSection({ data }: { data: BannerData }) {
  return (
    <section className="px-5 pb-20 sm:px-8 sm:pb-28">
      <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-frame">
        <Image src={data.image} alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-forest/70" />
        <div className="relative px-6 py-20 text-center sm:py-28">
          <h2 className="mx-auto max-w-2xl font-display text-4xl font-light leading-tight text-paper sm:text-6xl">
            <Emphasis text={data.title} />
          </h2>
          {data.text && <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-sage-soft">{data.text}</p>}
          <Link
            href="/tienda"
            className="group mt-9 inline-flex items-center gap-2.5 rounded-ctl bg-paper px-8 py-4 text-sm tracking-wide text-forest transition hover:bg-sand"
          >
            {data.cta} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
