"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Check, Droplets, MessageCircle, Minus, Plus, ShoppingBag, Store, Truck } from "lucide-react";
import { latinName, type Product } from "@/data/products";
import { useCatalog } from "./CatalogContext";
import { useShop } from "./ShopContext";
import { deliverySummary } from "@/lib/shop/totals";
import { cheapestVariant, finalPrice, isAvailable, isOnSale, maxQty, pickVariant } from "@/lib/shop/variants";
import { formatPrice } from "@/lib/format";
import { isWhatsAppConfigured, whatsappUrl } from "@/lib/whatsapp";
import { useCart } from "./CartContext";

export default function ProductView({ product }: { product: Product }) {
  const { add, openCart } = useCart();
  const [active, setActive] = useState(0);
  const { settings, deliveries } = useShop();
  const { getProduct } = useCatalog();
  const [variantId, setVariantId] = useState(() => cheapestVariant(product.variants).id);
  /** Agregados tildados: slug → variante elegida. */
  const [extras, setExtras] = useState<Record<string, string>>({});
  const [wantedQty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const scroller = useRef<HTMLDivElement>(null);

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const options = product.options ?? [];
  const available = isAvailable(variant);
  const limit = maxQty(variant);
  const qty = Math.max(1, Math.min(wantedQty, limit));
  const addons = (product.addons ?? []).flatMap((s) => {
    const p = getProduct(s);
    const variants = p?.variants.filter(isAvailable) ?? [];
    return p && variants.length ? [{ product: p, variants }] : [];
  });
  const chosen = addons.flatMap((a) => {
    const v = a.variants.find((x) => x.id === extras[a.product.slug]);
    return v ? [{ slug: a.product.slug, variant: v }] : [];
  });
  const addTotal = finalPrice(variant) * qty + chosen.reduce((n, c) => n + finalPrice(c.variant), 0);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Celular: la barra de compra aparece mientras el botón principal no se ve, y se corre al llegar al pie.
  const buyRow = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    const footer = document.querySelector("footer");
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setShowBar(visible.size === 0);
    });
    if (buyRow.current) io.observe(buyRow.current);
    if (footer) io.observe(footer);
    return () => io.disconnect();
  }, []);

  const detail = options.length ? ` (${variant.label})` : "";
  const askHref = isWhatsAppConfigured(settings.whatsapp)
    ? whatsappUrl(settings.whatsapp, `¡Hola Ancora! Quiero consultar por ${product.name}${detail}.`)
    : null;

  const handleAdd = () => {
    if (!available) return;
    add(product.slug, variant.id, qty);
    for (const c of chosen) add(c.slug, c.variant.id, 1);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setAdded(false);
      openCart();
    }, 650);
  };

  // Mobile swipe gallery: sync dots with scroll position
  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  const goTo = (i: number) => {
    setActive(i);
    const el = scroller.current;
    if (el && el.offsetParent !== null) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  const choose = (index: number, value: string) => {
    const next = pickVariant(product.variants, variant.values ?? [], index, value);
    if (!next) return;
    setVariantId(next.id);
    const photo = next.image ? product.images.indexOf(next.image) : -1;
    if (photo >= 0) goTo(photo);
  };

  return (
    <section className="mx-auto grid max-w-7xl gap-8 px-5 pb-20 pt-5 sm:px-8 sm:pt-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      {/* Gallery */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        {/* Mobile: swipe */}
        <div className="-mx-5 sm:mx-0 lg:hidden">
          <div
            ref={scroller}
            onScroll={onScroll}
            className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
          >
            {product.images.map((src, i) => (
              <div key={src + i} className="relative aspect-[4/5] w-full shrink-0 snap-center bg-sage-soft sm:rounded-frame sm:overflow-hidden">
                <Image src={src} alt={`${product.name} — foto ${i + 1}`} fill priority={i === 0} sizes="100vw" className="object-cover" />
              </div>
            ))}
          </div>
          {product.images.length > 1 && (
            <div className="mt-1 flex justify-center">
              {product.images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  aria-label={`Ver foto ${i + 1}`}
                  aria-current={active === i}
                  className="flex h-11 w-5 items-center justify-center"
                >
                  <span className={`block h-1.5 rounded-full transition-all duration-300 ${active === i ? "w-6 bg-forest" : "w-1.5 bg-forest/30"}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Desktop: main + thumbs */}
        <div className="hidden gap-4 lg:grid lg:grid-cols-[84px_1fr]">
          <div className="flex flex-col gap-3">
            {product.images.map((src, i) => (
              <button
                key={src + i}
                onClick={() => setActive(i)}
                className={`relative aspect-[4/5] overflow-hidden rounded-frame bg-sage-soft ring-offset-2 ring-offset-paper transition ${
                  active === i ? "ring-1 ring-forest" : "opacity-60 hover:opacity-100"
                }`}
                aria-label={`Ver foto ${i + 1}`}
              >
                <Image src={src} alt="" fill sizes="84px" className="object-cover" />
              </button>
            ))}
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-frame bg-sage-soft">
            {product.images.map((src, i) => (
              <Image
                key={src + i}
                src={src}
                alt={`${product.name} — foto ${i + 1}`}
                fill
                priority={i === 0}
                sizes="50vw"
                className={`object-cover transition-all duration-700 ease-out ${
                  active === i ? "scale-100 opacity-100" : "scale-[1.03] opacity-0"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="lg:pt-6">
        <h1 className="rise font-display text-[2.8rem] font-light leading-[1] text-forest sm:text-6xl">{product.name}</h1>
        {latinName(product) && <p className="rise d1 mt-2 font-display text-xl italic text-ink/75">{product.latin}</p>}

        <p key={variant.id} className="fade mt-6 text-[2rem] leading-tight text-forest tabular-nums">
          {formatPrice(finalPrice(variant))}
          {isOnSale(variant) && (
            <s className="ml-3 text-xl text-ink/65">
              <span className="sr-only">Antes </span>
              {formatPrice(variant.price)}
            </s>
          )}
        </p>
        {settings.priceNote && <p className="mt-1 text-xs text-ink/75">{settings.priceNote}</p>}

        <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-ink/70">{product.description}</p>

        {product.care && (
          <p className="mt-5 inline-flex items-center gap-2 rounded-ctl bg-sage-soft px-4 py-2 text-[13px] text-forest">
            <Droplets size={15} strokeWidth={1.6} /> {product.care}
          </p>
        )}

        {/* Opciones: con una sola se muestra el precio de cada valor; con varias, el de la combinación va arriba */}
        {options.map((o, i) => (
          <div key={o.name} className={i === 0 ? "mt-8" : "mt-5"} role="group" aria-label={o.name}>
            <p className="text-xs uppercase tracking-[0.22em] text-ink/75">{o.name}</p>
            <div className={options.length === 1 ? "mt-3 grid grid-cols-3 gap-2" : "mt-3 flex flex-wrap gap-2"}>
              {o.values.map((value) => {
                const target = pickVariant(product.variants, variant.values ?? [], i, value);
                if (!target) return null;
                const on = variant.values?.[i] === value;
                const out = !isAvailable(target);
                return (
                  <button
                    key={value}
                    onClick={() => choose(i, value)}
                    aria-pressed={on}
                    className={`min-h-11 rounded-ctl border px-3 py-3 text-left transition ${
                      on ? "border-forest bg-forest text-paper" : `border-forest/15 text-forest hover:border-forest/50 ${out ? "border-dashed" : ""}`
                    }`}
                  >
                    <span className="block text-[13px] font-medium leading-tight">{value}</span>
                    {(options.length === 1 || out) && (
                      <span className={`mt-1 block text-xs tabular-nums ${on ? "text-paper/70" : "text-ink/75"}`}>
                        {out ? "Agotado" : formatPrice(finalPrice(target))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {available && variant.stock != null && variant.stock <= 5 && (
          <p className="mt-4 text-[13px] text-clay-ink">{variant.stock === 1 ? "Queda 1 unidad" : `Quedan ${variant.stock} unidades`}</p>
        )}

        {/* Agregados */}
        {addons.length > 0 && (
          <fieldset className="mt-8">
            <legend className="text-xs uppercase tracking-[0.22em] text-ink/75">{settings.addonsTitle}</legend>
            <ul className="mt-3 divide-y divide-forest/10 border-y border-forest/10">
              {addons.map(({ product: p, variants }) => {
                const picked = extras[p.slug];
                const v = variants.find((x) => x.id === picked) ?? variants[0];
                return (
                  <li key={p.slug} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
                    <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={!!picked}
                        onChange={(e) => setExtras((x) => ({ ...x, [p.slug]: e.target.checked ? v.id : "" }))}
                        className="h-5 w-5 shrink-0 accent-[#303e30]"
                      />
                      <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded-frame bg-sage-soft">
                        <Image src={v.image || p.images[0]} alt="" fill sizes="40px" className="object-cover" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm leading-tight text-forest">{p.name}</span>
                        <span className="text-xs tabular-nums text-ink/75">{formatPrice(finalPrice(v))}</span>
                      </span>
                    </label>
                    {variants.length > 1 && (
                      <select
                        value={v.id}
                        onChange={(e) => setExtras((x) => ({ ...x, [p.slug]: e.target.value }))}
                        aria-label={`Opción de ${p.name}`}
                        className="h-11 max-w-[45%] rounded-ctl border border-forest/15 bg-paper px-3 text-[13px] text-forest"
                      >
                        {variants.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </li>
                );
              })}
            </ul>
          </fieldset>
        )}

        {/* Qty + add */}
        <div ref={buyRow} className="mt-6 flex gap-3">
          <div className="flex items-center rounded-ctl border border-forest/20">
            <button
              onClick={() => setQty(Math.max(1, qty - 1))}
              className="flex h-14 w-12 items-center justify-center rounded-ctl text-forest transition hover:bg-forest/5 disabled:opacity-30"
              disabled={qty <= 1}
              aria-label="Restar uno"
            >
              <Minus size={16} />
            </button>
            <span className="w-6 text-center tabular-nums">{qty}</span>
            <button
              onClick={() => setQty(Math.min(limit, qty + 1))}
              disabled={qty >= limit}
              className="flex h-14 w-12 items-center justify-center rounded-ctl text-forest transition hover:bg-forest/5 disabled:opacity-30"
              aria-label="Sumar uno"
            >
              <Plus size={16} />
            </button>
          </div>
          <button
            onClick={handleAdd}
            disabled={!available}
            className={`flex h-14 flex-1 items-center justify-center gap-2 rounded-ctl text-sm tracking-wide text-paper transition-all duration-300 ${
              added ? "bg-olive" : "bg-forest hover:bg-olive active:scale-[0.98] disabled:bg-ink/60 disabled:active:scale-100"
            }`}
          >
            {!available ? (
              "Agotado"
            ) : added ? (
              <span className="fade flex items-center gap-2">
                <Check size={18} /> Agregado
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <ShoppingBag size={17} strokeWidth={1.6} /> Agregar · {formatPrice(addTotal)}
              </span>
            )}
          </button>
        </div>

        {askHref && (
          <a
            href={askHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex h-12 items-center justify-center gap-2 rounded-ctl border border-forest/25 text-sm text-forest transition hover:border-forest"
          >
            <MessageCircle size={17} strokeWidth={1.6} /> Consultar por WhatsApp
          </a>
        )}

        <ul className="mt-8 divide-y divide-forest/10 border-y border-forest/10 text-sm text-ink/70">
          {deliveries.map((d) => {
            const Icon = d.needsAddress ? Truck : Store;
            return (
              <li key={d.id} className="flex items-center gap-3 py-4">
                <Icon size={17} strokeWidth={1.5} className="shrink-0 text-olive" /> {d.name} · {deliverySummary(d)}
              </li>
            );
          })}
        </ul>
      </div>

      <div
        inert={!showBar}
        className={`fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-forest/10 bg-paper px-5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-10px_30px_-20px_rgba(48,62,48,0.5)] transition-[translate,visibility] duration-300 sm:px-8 lg:hidden ${
          showBar ? "translate-y-0" : "invisible translate-y-full"
        }`}
      >
        <div className="min-w-0 flex-1">
          <p className="text-lg leading-tight tabular-nums text-forest">{formatPrice(addTotal)}</p>
          <p className="truncate text-xs text-ink/75">
            {[options.length ? variant.label : product.name, qty > 1 && `${qty} unidades`, chosen.length > 0 && "con agregados"].filter(Boolean).join(" · ")}
          </p>
        </div>
        <button
          onClick={handleAdd}
          disabled={!available}
          className={`h-12 shrink-0 rounded-ctl px-6 text-sm tracking-wide text-paper transition ${added ? "bg-olive" : "bg-forest disabled:bg-ink/60"}`}
        >
          {!available ? "Agotado" : added ? "Agregado" : "Agregar al carrito"}
        </button>
      </div>
    </section>
  );
}
