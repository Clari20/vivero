import "server-only";
import { getPayloadClient } from "./payload";

const baseUrl = () => process.env.MP_BASE_URL ?? "https://api.mercadopago.com";
export const mpConfigured = () => Boolean(process.env.MP_ACCESS_TOKEN);

export class MercadoPagoError extends Error {}

async function mp(path: string, init: RequestInit = {}) {
  const response = await fetch(`${baseUrl()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
    signal: AbortSignal.timeout(15000),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error("Mercado Pago respondió", response.status, JSON.stringify(body).slice(0, 500));
    throw new MercadoPagoError(
      response.status === 401 || response.status === 403
        ? "Mercado Pago rechazó la clave. Revisá MP_ACCESS_TOKEN en el archivo .env.local."
        : "Mercado Pago no pudo procesar la solicitud.",
    );
  }
  return body;
}

// Crea el pago en Mercado Pago para un pedido guardado y devuelve la dirección del pago
export async function payOrder(orderId: string, origin: string) {
  if (!mpConfigured()) throw new MercadoPagoError("Mercado Pago no está configurado.");
  const payload = await getPayloadClient();
  const order = await payload.findByID({
    collection: "orders",
    id: orderId,
    depth: 1,
    overrideAccess: true,
  });
  const items = order.items.map((item) => {
    const product = typeof item.product === "object" ? item.product : null;
    return {
      id: String(product?.id ?? item.product),
      title: product?.name ?? "Producto",
      quantity: item.quantity,
      unit_price: item.unitPrice ?? 0,
      currency_id: "ARS",
    };
  });
  if (order.shippingCost)
    items.push({
      id: "envio",
      title: "Envío",
      quantity: 1,
      unit_price: order.shippingCost,
      currency_id: "ARS",
    });
  // Mercado Pago cobra la suma de los items: tiene que coincidir con el pedido
  const sum = items.reduce((total, item) => total + item.unit_price * item.quantity, 0);
  if (sum !== order.total) throw new MercadoPagoError("El total del pedido no coincide.");
  const site = (process.env.NEXT_PUBLIC_SITE_URL || origin).replace(/\/$/, "");
  const result = await mp("/checkout/preferences", {
    method: "POST",
    body: JSON.stringify({
      items,
      external_reference: order.id,
      back_urls: {
        success: `${site}/pago/resultado`,
        pending: `${site}/pago/resultado`,
        failure: `${site}/pago/resultado`,
      },
      // Publicada (https) el cliente vuelve solo a la tienda al aprobarse el pago
      ...(site.startsWith("https://") ? { auto_return: "approved" } : {}),
      statement_descriptor: "RAIZ VIVERO",
    }),
  });
  if (typeof result.init_point !== "string")
    throw new MercadoPagoError("Mercado Pago no devolvió la dirección de pago.");
  return result.init_point as string;
}

export type PaymentCheck = "paid" | "pending" | "rejected";

// Consulta el pago directamente a Mercado Pago: no se confía en lo que trae la dirección de vuelta
export async function checkPayment(paymentId: string, orderId: string): Promise<PaymentCheck> {
  if (!/^\d{1,20}$/.test(paymentId)) throw new MercadoPagoError("Pago inválido.");
  const payload = await getPayloadClient();
  const order = await payload.findByID({
    collection: "orders",
    id: orderId,
    depth: 0,
    overrideAccess: true,
  });
  const payment = await mp(`/v1/payments/${paymentId}`);
  if (payment.external_reference !== order.id) throw new MercadoPagoError("Pago de otro pedido.");
  if (payment.status === "approved") {
    if (payment.transaction_amount !== order.total || payment.currency_id !== "ARS")
      throw new MercadoPagoError("El monto pagado no coincide con el pedido.");
    return "paid";
  }
  return ["rejected", "cancelled"].includes(payment.status) ? "rejected" : "pending";
}
