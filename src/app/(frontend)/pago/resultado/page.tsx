import Link from "next/link";
import { appAuth } from "@/lib/app-auth";
import { checkPayment, MercadoPagoError, type PaymentCheck } from "@/lib/mercadopago";
import { getPayloadClient } from "@/lib/payload";
import { PayButton } from "@/components/pay-button";

export const metadata = { title: "Resultado del pago — Raíz" };

type Params = Promise<Record<string, string | string[] | undefined>>;
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function PaymentResult({ searchParams }: { searchParams: Params }) {
  const params = await searchParams;
  const orderId = one(params.external_reference) ?? "";
  const paymentId = one(params.payment_id) ?? one(params.collection_id) ?? "";
  const user = await appAuth.currentUser();
  let result: PaymentCheck | "unknown" | "error" = "unknown";
  let message = "";
  if (user && orderId) {
    const payload = await getPayloadClient();
    const order = await payload
      .findByID({ collection: "orders", id: orderId, depth: 0, overrideAccess: true })
      .catch(() => null);
    const owner = order && (typeof order.owner === "object" ? order.owner.id : order.owner);
    if (order && owner === user.id && order.payment === "mercadopago") {
      if (order.status === "paid") result = "paid";
      else if (paymentId) {
        try {
          result = await checkPayment(paymentId, order.id);
          await payload.update({
            collection: "orders",
            id: order.id,
            data: { status: result, mpPaymentId: paymentId },
            overrideAccess: true,
          });
        } catch (error) {
          result = "error";
          message =
            error instanceof MercadoPagoError ? error.message : "No pudimos verificar el pago.";
        }
      } else result = "rejected";
    }
  }
  const texts = {
    paid: ["¡Pago aprobado!", "Recibimos tu pago. Ya estamos preparando tu pedido."],
    pending: [
      "Tu pago está pendiente",
      "Mercado Pago todavía no lo confirmó. Cuando se acredite, vas a ver el pedido como pagado en Mi cuenta.",
    ],
    rejected: [
      "El pago no se completó",
      "No se cobró nada. Podés intentarlo de nuevo cuando quieras.",
    ],
    error: ["No pudimos verificar el pago", message],
    unknown: [
      "No encontramos ese pago",
      user
        ? "Revisá tus pedidos en Mi cuenta."
        : "Iniciá sesión con la cuenta con la que hiciste el pedido y volvé a abrir esta página.",
    ],
  } as const;
  const [title, text] = texts[result];
  return (
    <main className="mx-auto flex min-h-[500px] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
      <h1 className="font-serif text-5xl" role="status">
        {title}
      </h1>
      <p className="mt-6 text-sm leading-7 text-[var(--muted)]">{text}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        {(result === "rejected" || result === "pending") && (
          <PayButton orderId={orderId} label="Pagar de nuevo" />
        )}
        <Link href="/cuenta" className="rounded-full border border-[var(--line)] px-6 py-3 text-xs">
          Ver mis pedidos
        </Link>
        <Link href="/tienda" className="text-xs underline underline-offset-4">
          Seguir explorando
        </Link>
      </div>
    </main>
  );
}
