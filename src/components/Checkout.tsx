"use client";

import Image from "next/image";
import Link from "next/link";
import { cloneElement, isValidElement, useId, useState } from "react";
import { ArrowLeft, Check, Copy, CreditCard, Info, MessageCircle, Store, Truck, X } from "lucide-react";
import { useCart } from "./CartContext";
import { useShop } from "./ShopContext";
import { adjustLabel, computeTotals, deliverySummary } from "@/lib/shop/totals";
import { finalPrice } from "@/lib/shop/variants";
import { formatPrice } from "@/lib/format";
import { useModal } from "./useModal";
import { placeOrder } from "@/app/(site)/checkout/actions";
import { buildOrderMessage, isWhatsAppConfigured, whatsappUrl, type CheckoutData } from "@/lib/whatsapp";

type Errors = Partial<Record<keyof CheckoutData | "payment", string>>;

export default function Checkout() {
  const { lines, subtotal, hydrated, count } = useCart();
  const [data, setData] = useState<CheckoutData>({
    name: "",
    phone: "",
    address: "",
    city: "",
    notes: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [preview, setPreview] = useState<string | null>(null);
  const { settings, payments, deliveries } = useShop();
  const [deliveryId, setDeliveryId] = useState(deliveries[0]?.id);
  const [paymentId, setPaymentId] = useState(payments.length === 1 ? payments[0].id : undefined);
  const delivery = deliveries.find((d) => d.id === deliveryId) ?? deliveries[0];
  const payment = payments.find((p) => p.id === paymentId);
  const needsAddress = !!delivery?.needsAddress;
  const totals = computeTotals(subtotal, payment, delivery);
  const configured = isWhatsAppConfigured(settings.whatsapp);

  const set = <K extends keyof CheckoutData>(k: K, v: CheckoutData[K]) => {
    setData((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = () => {
    const e: Errors = {};
    if (data.name.trim().length < 2) e.name = "Ingresá tu nombre";
    if (data.phone.replace(/\D/g, "").length < 8) e.phone = "Ingresá un teléfono válido";
    if (needsAddress && data.address.trim().length < 4) e.address = "Ingresá la dirección de envío";
    if (payments.length > 0 && !payment) e.payment = "Elegí cómo querés pagar";
    setErrors(e);
    return Object.keys(e)[0];
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const invalid = validate();
    if (invalid) {
      const field = (ev.currentTarget as HTMLFormElement).querySelector<HTMLElement>(`[data-field="${invalid}"]`);
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: "center" });
      return;
    }
    const msg = buildOrderMessage(lines, totals, data, delivery, payment, settings);
    // Se registra para las estadísticas del panel sin esperar la respuesta, así WhatsApp se abre dentro del gesto del usuario.
    void placeOrder({ ...data, deliveryId: delivery?.id, paymentId: payment?.id, items: lines.map((l) => ({ slug: l.product.slug, variantId: l.variant.id, qty: l.qty })) });
    if (configured) {
      window.open(whatsappUrl(settings.whatsapp, msg), "_blank", "noopener,noreferrer");
    } else {
      setPreview(msg);
    }
  };

  if (!hydrated) {
    return <div className="mx-auto min-h-[60vh] max-w-6xl px-5 py-16" />;
  }

  if (lines.length === 0) {
    return (
      <div className="fade mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 py-20 text-center">
        <p className="font-display text-5xl font-light text-forest">Tu carrito está vacío</p>
        <p className="mt-3 text-ink/75">Agregá algunos productos para finalizar tu pedido.</p>
        <Link href="/tienda" className="mt-8 rounded-ctl bg-forest px-8 py-4 text-sm text-paper transition hover:bg-olive">
          Ir a la tienda
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-6 sm:px-8 sm:pt-10">
      <Link href="/tienda" className="inline-flex items-center gap-2 text-sm text-ink/75 transition hover:text-forest">
        <ArrowLeft size={15} /> Seguir comprando
      </Link>
      <h1 className="rise mt-4 font-display text-5xl font-light text-forest sm:text-6xl">Finalizar compra</h1>
      <p className="rise d1 mt-2 max-w-2xl text-[15px] text-ink/75">{settings.checkoutIntro}</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        {/* Form */}
        <form onSubmit={submit} noValidate className="rise d2 order-2 space-y-10 lg:order-1">
          <fieldset>
            <legend className="font-display text-2xl text-forest">Tus datos</legend>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Nombre y apellido" error={errors.name} required>
                <input
                  data-field="name"
                  value={data.name}
                  onChange={(e) => set("name", e.target.value)}
                  autoComplete="name"
                  placeholder="Ej: Lucía Fernández"
                  className={inputCls(!!errors.name)}
                />
              </Field>
              <Field label="Teléfono" error={errors.phone} required>
                <input
                  data-field="phone"
                  value={data.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="Ej: 351 234 5678"
                  className={inputCls(!!errors.phone)}
                />
              </Field>
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-display text-2xl text-forest">Entrega</legend>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {deliveries.map((d) => (
                <Choice
                  key={d.id}
                  active={d.id === delivery?.id}
                  onClick={() => setDeliveryId(d.id)}
                  icon={d.needsAddress ? <Truck size={20} strokeWidth={1.5} /> : <Store size={20} strokeWidth={1.5} />}
                  title={d.name}
                  desc={[deliverySummary(d), d.description].filter(Boolean).join(" · ")}
                />
              ))}
            </div>

            <div
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
                needsAddress ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="grid gap-4 p-px sm:grid-cols-[1.6fr_1fr]">
                  <Field label="Dirección" error={errors.address} required>
                    <input
                      data-field="address"
                      value={data.address}
                      onChange={(e) => set("address", e.target.value)}
                      autoComplete="street-address"
                      placeholder="Calle, número, piso/depto"
                      tabIndex={needsAddress ? 0 : -1}
                      className={inputCls(!!errors.address)}
                    />
                  </Field>
                  <Field label="Localidad">
                    <input
                      value={data.city}
                      onChange={(e) => set("city", e.target.value)}
                      autoComplete="address-level2"
                      placeholder="Ej: Nueva Córdoba"
                      tabIndex={needsAddress ? 0 : -1}
                      className={inputCls(false)}
                    />
                  </Field>
                </div>
              </div>
            </div>
          </fieldset>

          {payments.length > 0 && (
            <fieldset data-field="payment" tabIndex={-1} className="outline-none" aria-describedby={errors.payment ? "err-pago" : undefined}>
              <legend className="font-display text-2xl text-forest">Pago</legend>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {payments.map((p) => (
                  <Choice
                    key={p.id}
                    active={p.id === payment?.id}
                    onClick={() => {
                      setPaymentId(p.id);
                      setErrors((e) => ({ ...e, payment: undefined }));
                    }}
                    icon={<CreditCard size={20} strokeWidth={1.5} />}
                    title={p.name}
                    desc={[adjustLabel(p.adjustPct), p.description].filter(Boolean).join(" · ")}
                  />
                ))}
              </div>
              <p id="err-pago" role="alert" className="mt-1.5 text-xs text-clay-ink">
                {errors.payment}
              </p>
            </fieldset>
          )}

          <fieldset>
            <legend className="font-display text-2xl text-forest">
              Observaciones <span className="font-sans text-sm text-ink/75">(opcional)</span>
            </legend>
            <textarea
              value={data.notes}
              onChange={(e) => set("notes", e.target.value)}
              rows={3}
              placeholder="Horario preferido, es un regalo, consultas…"
              className={`${inputCls(false)} mt-5 h-auto resize-none py-3`}
            />
          </fieldset>

          <div>
            <button
              type="submit"
              className="flex h-14 w-full items-center justify-center gap-2.5 rounded-ctl bg-[#25D366] text-[15px] font-medium text-forest shadow-[0_8px_24px_-10px_rgba(37,211,102,0.8)] transition hover:brightness-95 active:scale-[0.99]"
            >
              <MessageCircle size={19} /> Finalizar pedido por WhatsApp
            </button>
            {!configured && process.env.NODE_ENV !== "production" && (
              <p className="mt-3 flex items-start gap-2 text-xs text-ink/75">
                <Info size={14} className="mt-px shrink-0" />
                Modo demo: el número de WhatsApp todavía no está configurado. Vas a ver una vista previa del mensaje.
              </p>
            )}
          </div>
        </form>

        {/* Summary */}
        <aside className="rise d1 order-1 lg:order-2">
          <div className="rounded-frame bg-cream p-6 lg:sticky lg:top-28">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-2xl text-forest">Tu pedido</h2>
              <span className="text-xs text-ink/75">
                {count} {count === 1 ? "producto" : "productos"}
              </span>
            </div>
            <ul className="mt-5 space-y-4">
              {lines.map((l) => (
                <li key={l.key} className="flex items-center gap-4">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-frame bg-sage-soft">
                    <Image src={l.variant.image || l.product.images[0]} alt="" fill sizes="56px" className="object-cover" />
                    <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-forest px-1 text-xs text-paper">
                      {l.qty}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-forest">{l.product.name}</p>
                    {!!l.product.options?.length && <p className="text-xs text-ink/75">{l.variant.label}</p>}
                  </div>
                  <p className="text-sm tabular-nums text-forest">{formatPrice(finalPrice(l.variant) * l.qty)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-6 space-y-2 border-t border-forest/10 pt-5 text-sm">
              <div className="flex justify-between text-ink/75">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              {payment && totals.adjust !== 0 && (
                <div className="flex justify-between gap-4 text-ink/75">
                  <span>
                    {payment.name}, {adjustLabel(payment.adjustPct)}
                  </span>
                  <span className="whitespace-nowrap tabular-nums">
                    {totals.adjust < 0 ? "−" : "+"}
                    {formatPrice(Math.abs(totals.adjust))}
                  </span>
                </div>
              )}
              {delivery && (
                <div className="flex justify-between text-ink/75">
                  <span>Entrega</span>
                  <span className="tabular-nums">
                    {totals.delivery === null ? "A coordinar" : totals.delivery === 0 ? "Sin cargo" : formatPrice(totals.delivery)}
                  </span>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-2">
                <span className="text-forest">Total</span>
                <span className="text-2xl text-forest tabular-nums">{formatPrice(totals.total)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {preview && <PreviewModal message={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}

const inputCls = (err: boolean) =>
  `h-12 w-full rounded-ctl border bg-paper px-4 text-[15px] text-ink outline-none transition placeholder:text-ink/65 focus:border-forest/60 focus:ring-4 focus:ring-sage/40 ${
    err ? "border-clay-ink" : "border-forest/15"
  }`;

function Field({
  label,
  error,
  required,
  children,
}: {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  const errId = useId();
  const control = isValidElement<Record<string, unknown>>(children)
    ? cloneElement(children, {
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errId : undefined,
        "aria-required": required ? true : undefined,
      })
    : children;
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-ink/75">
        {label}
        {required && <span aria-hidden> *</span>}
      </span>
      {control}
      <span id={errId} role="alert" className="block">
        {error && <span className="fade mt-1.5 block text-xs text-clay-ink">{error}</span>}
      </span>
    </label>
  );
}

function Choice({
  active,
  onClick,
  icon,
  title,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex items-start gap-3 rounded-ctl border p-4 text-left transition ${
        active ? "border-forest bg-sage-soft/70" : "border-forest/15 hover:border-forest/40"
      }`}
    >
      <span className={`mt-0.5 ${active ? "text-forest" : "text-ink/75"}`}>{icon}</span>
      <span className="flex-1">
        <span className="block text-sm font-medium text-forest">{title}</span>
        {desc && <span className="mt-0.5 block text-xs text-ink/75">{desc}</span>}
      </span>
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
          active ? "border-forest bg-forest text-paper" : "border-forest/25"
        }`}
      >
        {active && <Check size={12} />}
      </span>
    </button>
  );
}

function PreviewModal({ message, onClose }: { message: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  const panel = useModal<HTMLDivElement>(true, onClose);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = message;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Render WhatsApp-style *bold* and _italic_
  const render = (text: string) =>
    text.split("\n").map((line, i) => (
      <span key={i} className="block min-h-[1.2em]">
        {line.split(/(\*[^*]+\*|_[^_]+_)/g).map((part, j) =>
          part.startsWith("*") && part.endsWith("*") ? (
            <strong key={j}>{part.slice(1, -1)}</strong>
          ) : part.startsWith("_") && part.endsWith("_") ? (
            <em key={j}>{part.slice(1, -1)}</em>
          ) : (
            <span key={j}>{part}</span>
          ),
        )}
      </span>
    ));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Vista previa del pedido">
      <div className="fade absolute inset-0 bg-forest/50 backdrop-blur-[2px]" onClick={onClose} />
      <div ref={panel} tabIndex={-1} className="rise relative flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-frame bg-paper shadow-2xl sm:rounded-frame">
        <div className="flex items-center justify-between border-b border-forest/10 px-6 py-4">
          <div>
            <p className="font-display text-2xl text-forest">Vista previa del pedido</p>
            <p className="text-xs text-ink/75">Así llegaría el mensaje a WhatsApp</p>
          </div>
          <button onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-forest/5" aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-[#ECE5DD] px-4 py-5">
          <div className="relative ml-auto max-w-[92%] rounded-2xl rounded-tr-sm bg-[#DCF8C6] px-4 py-3 text-[13.5px] leading-snug text-[#111b21] shadow-sm">
            {render(message)}
            <span className="mt-1 block text-right text-[11px] text-[#667781]">ahora ✓✓</span>
          </div>
        </div>

        <div className="space-y-2 border-t border-forest/10 px-6 py-4">
          <div className="flex items-start gap-2 rounded-frame bg-sand/70 px-3 py-2 text-xs text-ink/75">
            <Info size={14} className="mt-px shrink-0" />
            <span>
              {process.env.NODE_ENV !== "production" ? (
                <>
                  Número de WhatsApp sin configurar. Definilo en el panel, en Ajustes, para
                  enviar el pedido directamente.
                </>
              ) : (
                "Copiá el mensaje y enviánoslo por WhatsApp para confirmar tu pedido."
              )}
            </span>
          </div>
          <button
            onClick={copy}
            className={`flex h-12 w-full items-center justify-center gap-2 rounded-ctl text-sm text-paper transition ${
              copied ? "bg-olive" : "bg-forest hover:bg-olive"
            }`}
          >
            {copied ? (
              <>
                <Check size={16} /> Mensaje copiado
              </>
            ) : (
              <>
                <Copy size={16} /> Copiar mensaje
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
