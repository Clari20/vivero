import { appAuth } from "@/lib/app-auth";
import { MercadoPagoError, mpConfigured, payOrder } from "@/lib/mercadopago";
import { getPayloadClient } from "@/lib/payload";
import { sameOrigin } from "@/lib/request-security";

export const maxDuration = 30;

const fail = (error: string, status: number) => Response.json({ error }, { status });

// La tienda pregunta si Mercado Pago está activado
export async function GET() {
  return Response.json({ mercadopago: mpConfigured() });
}

// Vuelve a generar el pago de un pedido que quedó pendiente o rechazado
export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Solicitud no permitida.", 403);
  const user = await appAuth.currentUser();
  if (!user) return fail("Iniciá sesión para pagar.", 401);
  try {
    const { orderId } = await request.json();
    if (typeof orderId !== "string") return fail("Pedido inválido.", 400);
    const payload = await getPayloadClient();
    const order = await payload
      .findByID({
        collection: "orders",
        id: orderId,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null);
    const owner = order && (typeof order.owner === "object" ? order.owner.id : order.owner);
    if (!order || owner !== user.id) return fail("No encontramos ese pedido.", 404);
    if (order.payment !== "mercadopago" || order.status === "paid")
      return fail("Este pedido no tiene un pago pendiente.", 400);
    const url = await payOrder(order.id, new URL(request.url).origin);
    return Response.json({ url });
  } catch (error) {
    if (error instanceof MercadoPagoError) return fail(error.message, 502);
    console.error(error);
    return fail("No pudimos iniciar el pago.", 500);
  }
}
