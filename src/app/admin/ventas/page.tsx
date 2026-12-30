import { assertAdminPage } from "@/lib/auth/admin";
import { fetchDeliveries, fetchPayments } from "@/lib/shop/store";
import { DeliveriesForm, PaymentsForm } from "./MethodForms";

export default async function SalesAdmin() {
  await assertAdminPage();
  const [payments, deliveries] = await Promise.all([fetchPayments(), fetchDeliveries()]);
  return (
    <div className="max-w-3xl space-y-14">
      <div>
        <h1 className="font-display text-5xl font-light text-forest">Pagos y envíos</h1>
        <p className="mt-2 max-w-xl text-[15px] text-ink/75">
          Lo que el cliente elige al finalizar la compra. Sale en el mensaje de WhatsApp con el total ya calculado; el cobro se hace por fuera de la web.
        </p>
      </div>
      <section aria-labelledby="h-pagos">
        <h2 id="h-pagos" className="font-display text-3xl text-forest">Medios de pago</h2>
        <p className="mb-5 mt-1 text-sm text-ink/75">El descuento o recargo se aplica a los productos, no al envío. Si no hay ninguno visible, no se le pregunta al cliente.</p>
        <PaymentsForm items={payments} />
      </section>
      <section aria-labelledby="h-envios">
        <h2 id="h-envios" className="font-display text-3xl text-forest">Formas de entrega</h2>
        <p className="mb-5 mt-1 text-sm text-ink/75">También se muestran en la ficha de cada producto.</p>
        <DeliveriesForm items={deliveries} />
      </section>
    </div>
  );
}
