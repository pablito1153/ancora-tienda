"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "./CartContext";
import { formatPrice } from "@/lib/format";
import { finalPrice, maxQty } from "@/lib/shop/variants";
import { useModal } from "./useModal";
import { useShop } from "./ShopContext";

export default function CartDrawer() {
  const { isOpen, closeCart, lines, subtotal, setQty, remove, count } = useCart();
  const { payments } = useShop();

  const panel = useModal<HTMLElement>(isOpen, closeCart);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Carrito">
      <div className="fade absolute inset-0 bg-forest/40 backdrop-blur-[2px]" onClick={closeCart} />
      <aside ref={panel} tabIndex={-1} className="drawer-in absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-paper shadow-2xl">
        <div className="flex items-center justify-between border-b border-forest/10 px-6 py-5">
          <div>
            <h2 className="font-display text-3xl text-forest">Tu carrito</h2>
            <p aria-live="polite" className="text-xs text-ink/75">
              {count} {count === 1 ? "producto" : "productos"}
            </p>
          </div>
          <button
            onClick={closeCart}
            className="flex h-11 w-11 items-center justify-center rounded-full text-forest transition hover:bg-forest/5"
            aria-label="Cerrar carrito"
          >
            <X size={20} />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sage-soft text-olive">
              <ShoppingBag size={26} strokeWidth={1.4} />
            </div>
            <p className="font-display text-2xl text-forest">Tu carrito está vacío</p>
            <p className="max-w-[260px] text-sm text-ink/75">
              Todavía no agregaste nada. Explorá la tienda y encontrá tu próxima planta.
            </p>
            <Link
              href="/tienda"
              onClick={closeCart}
              className="mt-2 rounded-ctl bg-forest px-7 py-3 text-sm text-paper transition hover:bg-olive"
            >
              Ver la tienda
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-forest/10 overflow-y-auto px-6">
              {lines.map((l) => (
                <li key={l.key} className="fade flex gap-4 py-5">
                  <Link
                    href={`/producto/${l.product.slug}`}
                    onClick={closeCart}
                    className="relative h-24 w-20 shrink-0 overflow-hidden rounded-frame bg-sage-soft"
                  >
                    <Image src={l.variant.image || l.product.images[0]} alt={l.product.name} fill sizes="80px" className="object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-display text-xl leading-tight text-forest">{l.product.name}</p>
                        {!!l.product.options?.length && <p className="mt-0.5 text-xs text-ink/75">{l.variant.label}</p>}
                      </div>
                      <button
                        onClick={() => remove(l.key)}
                        className="relative -mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink/75 transition after:absolute after:-inset-1.5 hover:bg-clay/30 hover:text-clay-ink"
                        aria-label={`Eliminar ${l.product.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-ctl border border-forest/20">
                        <button
                          onClick={() => setQty(l.key, l.qty - 1)}
                          className="relative flex h-8 w-8 items-center justify-center rounded-ctl text-forest transition after:absolute after:-inset-1.5 hover:bg-forest/5"
                          aria-label="Restar uno"
                        >
                          <Minus size={14} />
                        </button>
                        <span aria-live="polite" className="w-7 text-center text-sm tabular-nums">{l.qty}</span>
                        <button
                          onClick={() => setQty(l.key, l.qty + 1)}
                          className="relative flex h-8 w-8 items-center justify-center rounded-ctl text-forest transition after:absolute after:-inset-1.5 hover:bg-forest/5 disabled:opacity-30"
                          disabled={l.qty >= maxQty(l.variant)}
                          aria-label="Sumar uno"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <p className="text-sm font-medium tabular-nums text-forest">{formatPrice(finalPrice(l.variant) * l.qty)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-forest/10 bg-cream px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-ink/75">Subtotal</span>
                <span className="text-2xl text-forest tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-ink/75">
                {payments.length > 0
                  ? "La entrega y el pago se eligen en el próximo paso."
                  : "En el próximo paso elegís la entrega. El pago lo coordinamos por WhatsApp."}
              </p>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="mt-4 block w-full rounded-ctl bg-forest py-4 text-center text-sm tracking-wide text-paper transition hover:bg-olive"
              >
                Finalizar compra
              </Link>
              <button
                onClick={closeCart}
                className="mt-2 w-full py-3 text-center text-xs text-ink/75 underline-offset-4 hover:underline"
              >
                Seguir comprando
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
