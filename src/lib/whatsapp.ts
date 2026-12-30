import type { CartLine } from "@/components/CartContext";
import { formatPrice } from "./format";
import type { Settings } from "./shop/settings";
import { adjustLabel, type DeliveryMethod, type PaymentMethod, type Totals } from "./shop/totals";
import { finalPrice } from "./shop/variants";

export type CheckoutData = { name: string; phone: string; address: string; city: string; notes: string };

export function buildOrderMessage(
  lines: CartLine[],
  totals: Totals,
  d: CheckoutData,
  delivery: DeliveryMethod | undefined,
  payment: PaymentMethod | undefined,
  settings: Settings,
) {
  const items = lines
    .map((l) => {
      const price = finalPrice(l.variant);
      const detail = l.product.options?.length ? ` (${l.variant.label})` : "";
      return `• ${l.qty} × ${l.product.name}${detail}\n   ${formatPrice(price)} c/u → *${formatPrice(price * l.qty)}*`;
    })
    .join("\n");

  const where = delivery?.needsAddress ? [d.address.trim(), d.city.trim()].filter(Boolean).join(", ") : "";
  const cost = totals.delivery === null ? "a coordinar" : totals.delivery === 0 ? "sin cargo" : formatPrice(totals.delivery);

  return [
    settings.orderGreeting,
    "",
    "*PEDIDO*",
    items,
    "",
    `Subtotal: ${formatPrice(totals.subtotal)}`,
    totals.adjust && payment ? `${payment.name}, ${adjustLabel(payment.adjustPct)}: ${totals.adjust < 0 ? "−" : "+"}${formatPrice(Math.abs(totals.adjust))}` : null,
    totals.delivery ? `Envío: ${formatPrice(totals.delivery)}` : null,
    `*Total: ${formatPrice(totals.total)}*`,
    delivery && totals.delivery === null ? "_(envío a coordinar)_" : null,
    ...(delivery ? ["", "*ENTREGA*", `${delivery.name} (${cost})`, where || null] : []),
    ...(payment ? ["", "*PAGO*", payment.name] : []),
    "",
    "*MIS DATOS*",
    `Nombre: ${d.name.trim()}`,
    `Teléfono: ${d.phone.trim()}`,
    ...(d.notes.trim() ? ["", "*OBSERVACIONES*", d.notes.trim()] : []),
    "",
    settings.orderClosing,
  ]
    .filter((line) => line !== null)
    .join("\n")
    .trim();
}

export const isWhatsAppConfigured = (number: string) => /^\d{8,15}$/.test(number);

export const HELLO_MESSAGE = "¡Hola Ancora! Quiero hacerles una consulta.";
export const REGRET_MESSAGE = "Hola Ancora, quiero arrepentirme de mi compra.\nMi nombre es: \nMi pedido es: ";

export const whatsappUrl = (number: string, message: string) => `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
