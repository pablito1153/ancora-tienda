/** Estados de un pedido. El stock se descuenta en los que tienen `holdsStock` y se devuelve al salir de ellos. */
export const ORDER_STATUSES = [
  { value: "nuevo", label: "Nuevo", holdsStock: false },
  { value: "confirmado", label: "Confirmado", holdsStock: true },
  { value: "entregado", label: "Entregado", holdsStock: true },
  { value: "cancelado", label: "Cancelado", holdsStock: false },
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number]["value"];
export const findStatus = (s: unknown) => ORDER_STATUSES.find((x) => x.value === s);

/** Los pedidos viejos guardaban un código en vez del nombre de la forma de entrega. */
export const deliveryName = (d: string) => (d === "pickup" ? "Retiro en vivero" : d === "shipping" ? "Envío a domicilio" : d);
