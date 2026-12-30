"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { latinName, minPrice, type Product } from "@/data/products";
import { useCatalog } from "./CatalogContext";
import { useCart } from "./CartContext";
import { formatPrice } from "@/lib/format";
import { isAvailable, isOnSale } from "@/lib/shop/variants";

export default function ProductCard({
  product,
  priority = false,
  showCategory = true,
  fullHeight = true,
}: {
  product: Product;
  priority?: boolean;
  /** Ocultala cuando la lista ya está filtrada por una sola categoría. */
  showCategory?: boolean;
  /** false cuando debajo de la tarjeta va más contenido. */
  fullHeight?: boolean;
}) {
  const { getCategory } = useCatalog();
  const hasSecond = product.images.length > 1;
  const single = product.variants.length === 1;
  const soldOut = !product.variants.some(isAvailable);
  const onSale = !soldOut && product.variants.some((v) => isAvailable(v) && isOnSale(v));
  const href = `/producto/${product.slug}`;

  return (
    <article className={`group relative flex flex-col overflow-hidden rounded-frame bg-card shadow-[0_14px_34px_-22px_rgba(48,62,48,0.45)] ring-1 ring-forest/[0.06] transition-shadow duration-500 hover:shadow-[0_20px_44px_-22px_rgba(48,62,48,0.55)] ${fullHeight ? "h-full" : ""}`}>
      <Link href={href} className="flex flex-1 flex-col">
        <div className="relative aspect-[4/5] overflow-hidden bg-sage-soft">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className={`object-cover transition-all duration-700 ease-out group-hover:scale-[1.04] ${
              hasSecond ? "group-hover:opacity-0" : ""
            }`}
          />
          {hasSecond && (
            <Image
              src={product.images[1]}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="hidden object-cover opacity-0 transition-all [@media(hover:hover)]:block duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-100"
            />
          )}
          {(soldOut || onSale) && (
            <span className={`absolute right-3 top-3 rounded-ctl px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] ${soldOut ? "bg-card/90 text-ink" : "bg-clay-ink text-paper"}`}>
              {soldOut ? "Agotado" : "Oferta"}
            </span>
          )}
          {showCategory && (
            <span className="absolute left-3 top-3 hidden whitespace-nowrap rounded-ctl bg-card/90 px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] text-forest sm:inline-block">
              {getCategory(product.category).name}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col px-3 pt-3 sm:px-4 sm:pt-3.5">
          <h3 className="font-display text-[1.2rem] leading-tight text-forest sm:text-[1.35rem]">{product.name}</h3>
          {latinName(product) && <p className="mt-0.5 hidden truncate text-[13px] italic text-ink/70 sm:block">{product.latin}</p>}
          <p className="mt-auto pt-1.5 text-[15px] tabular-nums text-ink">
            {!single && <span className="text-xs text-ink/65">desde </span>}
            {formatPrice(minPrice(product))}
            {single && onSale && <s className="ml-2 text-xs text-ink/65">{formatPrice(product.variants[0].price)}</s>}
          </p>
        </div>
      </Link>
      <CardAction product={product} href={href} />
    </article>
  );
}

/** Un solo tamaño: se agrega directo. Varios: lleva a la ficha para elegir. */
function CardAction({ product, href }: { product: Product; href: string }) {
  const { add, openCart } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const cls =
    "mx-3 mb-3 mt-3 flex min-h-11 items-center justify-center gap-2 rounded-ctl border border-forest/25 px-2 text-center text-[13px] text-forest transition hover:border-forest hover:bg-forest hover:text-paper sm:mx-4 sm:mb-4";

  if (product.variants.length > 1 || !isAvailable(product.variants[0])) {
    const options = product.options ?? [];
    const label = !product.variants.some(isAvailable)
      ? "Ver producto"
      : options.length === 1
        ? `Elegir ${options[0].name.toLowerCase()}`
        : "Ver opciones";
    return (
      <Link href={href} className={cls} aria-label={`${label}: ${product.name}`} tabIndex={-1}>
        {label}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={cls}
      aria-label={added ? `${product.name} agregado al carrito` : `Agregar ${product.name} al carrito`}
      onClick={() => {
        add(product.slug, product.variants[0].id, 1);
        setAdded(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          setAdded(false);
          openCart();
        }, 650);
      }}
    >
      {added ? (
        <span className="fade flex items-center gap-2">
          <Check size={16} /> Agregado
        </span>
      ) : (
        "Agregar"
      )}
    </button>
  );
}
