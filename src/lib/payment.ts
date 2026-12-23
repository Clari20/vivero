// Textos de la forma de pago, para el panel y la cuenta
export type PaymentInfo = { payment: string; status?: string | null };

export const paymentStatusNames: Record<string, string> = {
  paid: "pagado",
  pending: "pendiente",
  rejected: "rechazado",
};

export function paymentLabel({ payment, status }: PaymentInfo) {
  if (payment === "mercadopago")
    return `Mercado Pago · ${paymentStatusNames[status ?? "pending"] ?? "pendiente"}`;
  return payment === "card" ? "Tarjeta" : "Transferencia";
}

// Un pedido de Mercado Pago sin pagar no cuenta como venta
export const countsAsSale = ({ payment, status }: PaymentInfo) =>
  payment !== "mercadopago" || status === "paid";
