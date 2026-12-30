import Plant from "@/components/Plant";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import type { Product } from "@/data/products";
import type { FavoritesData } from "@/lib/home/sections";
import { SectionTitle, SeeAll } from "./shared";

/** `products` ya viene resuelto y ordenado (resolveFavorites). */
export default function FavoritesSection({ data, products }: { data: FavoritesData; products: Product[] }) {
  return (
    <section data-stage className="relative overflow-x-clip py-14 sm:py-20">
      <Plant
        src="/ambient/fern-blur.webp"
        w={760}
        h={507}
        behind
        enter="left"
        exit="left"
        depth={0.18}
        sizes="30vw"
        className="-left-[14vw] top-[22%] w-[44vw] max-w-[520px] sm:-left-[12vw] sm:w-[30vw]"
        imgClassName="fade-y"
      />
      <Plant
        src="/ambient/palm-blur.webp"
        w={600}
        h={1110}
        behind
        enter="right"
        exit="right"
        depth={0.24}
        sizes="20vw"
        className="-right-[12vw] bottom-[4%] w-[30vw] max-w-[340px] sm:-right-[7vw] sm:w-[17vw]"
        imgClassName="fade-y"
      />
      <div className="relative z-[1] mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="flex items-end justify-between gap-6">
          <SectionTitle title={data.title} />
          <SeeAll href="/tienda" label={data.linkLabel} />
        </Reveal>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p, i) => (
            <Reveal
              key={p.slug}
              delay={(i % 4) * 60}
              // En 3 columnas, 6 completan dos filas justas
              className={i >= 6 ? "md:max-lg:hidden" : ""}
            >
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
