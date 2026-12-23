import { logoutAdmin, tryAdminLogin } from "@/lib/admin-auth";
import { appAuth } from "@/lib/app-auth";
import { emailConfigured } from "@/lib/email";
import { getPayloadClient } from "@/lib/payload";
import { sameOrigin } from "@/lib/request-security";
import { StockError, placeOrder } from "@/lib/place-order";
import { MercadoPagoError, mpConfigured, payOrder } from "@/lib/mercadopago";

export const maxDuration = 30;

export async function GET() {
  const user = await appAuth.currentUser();
  if (!user)
    return Response.json({ user: null }, { headers: { "Cache-Control": "private, no-store" } });
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: "orders",
    user,
    overrideAccess: false,
    where: { owner: { equals: user.id } },
    sort: "-createdAt",
    depth: 1,
    limit: 20,
  });
  const orders = result.docs.map((order) => ({
    id: order.id,
    createdAt: order.createdAt,
    total: order.total ?? 0,
    delivery: order.delivery,
    carrier: order.carrier,
    address: order.address,
    shippingCost: order.shippingCost,
    stage: order.stage,
    payment: order.payment,
    status: order.status,
    items: order.items.map((item) => ({
      name: typeof item.product === "object" ? item.product.name : "Producto no disponible",
      quantity: item.quantity,
      unitPrice: item.unitPrice ?? 0,
    })),
  }));
  return Response.json(
    {
      user: { name: user.name, email: user.email, addresses: user.addresses ?? [] },
      orders,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json"))
    return Response.json({ error: "Solicitud inválida." }, { status: 415 });
  if (!sameOrigin(request))
    return Response.json({ error: "Origen no permitido." }, { status: 403 });
  try {
    const input = await request.json();
    const payload = await getPayloadClient();
    const text = (key: string, max = 150) =>
      typeof input[key] === "string" ? input[key].trim().slice(0, max) : "";
    if (input.operation === "logout") {
      await appAuth.logout();
      await logoutAdmin();
      return Response.json({ success: true });
    }
    if (input.operation === "signup" || input.operation === "login") {
      const email = text("email", 254).toLowerCase();
      const password = typeof input.password === "string" ? input.password : "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128)
        return Response.json(
          { error: "Ingresá un email válido y una contraseña de 8 a 128 caracteres." },
          { status: 400 },
        );
      if (input.operation === "signup") {
        if (text("name").length < 2)
          return Response.json({ error: "Ingresá tu nombre." }, { status: 400 });
        await payload.create({
          collection: "users",
          overrideAccess: false,
          data: { email, password, name: text("name", 100) },
        });
      }
      if (input.operation === "login" && (await tryAdminLogin(email, password))) {
        // La cuenta de cliente es opcional: solo existe si usa los mismos datos
        await appAuth.login(email, password).catch(() => appAuth.logout());
        return Response.json({ success: true, redirect: "/panel" });
      }
      await logoutAdmin();
      await appAuth.login(email, password);
      return Response.json({ success: true });
    }
    if (input.operation === "forgot") {
      if (!emailConfigured())
        return Response.json(
          { error: "El envío de emails todavía no está configurado." },
          { status: 503 },
        );
      const email = text("email", 254).toLowerCase();
      try {
        await payload.forgotPassword({ collection: "users", data: { email } });
      } catch (error) {
        // Misma respuesta exista o no la cuenta, para no revelar quién está registrado
        console.error("No se pudo enviar la recuperación de contraseña", error);
      }
      return Response.json({ success: true });
    }
    if (input.operation === "reset") {
      const token = text("token", 200);
      const password = typeof input.password === "string" ? input.password : "";
      if (!token || password.length < 8 || password.length > 128)
        return Response.json(
          { error: "Usá el enlace del email y una contraseña de 8 a 128 caracteres." },
          { status: 400 },
        );
      try {
        await payload.resetPassword({
          collection: "users",
          data: { token, password },
          overrideAccess: true,
        });
      } catch {
        return Response.json(
          { error: "El enlace venció o no es válido. Pedí uno nuevo." },
          { status: 400 },
        );
      }
      return Response.json({ success: true });
    }
    const user = await appAuth.currentUser();
    if (!user) return Response.json({ error: "Iniciá sesión para continuar." }, { status: 401 });
    if (input.operation === "address") {
      const address = {
        label: text("label", 50),
        street: text("street"),
        city: text("city", 100),
        postalCode: text("postalCode", 12),
      };
      if (Object.values(address).some((value) => value.length < 2))
        return Response.json(
          { error: "Completá todos los campos de la dirección." },
          { status: 400 },
        );
      const saved = user.addresses ?? [];
      const id = text("id", 100);
      if (id && !saved.some((item) => item.id === id))
        return Response.json({ error: "No encontramos esa dirección." }, { status: 404 });
      if (!id && saved.length >= 5)
        return Response.json({ error: "Podés guardar hasta 5 direcciones." }, { status: 400 });
      await payload.update({
        collection: "users",
        id: user.id,
        user,
        overrideAccess: false,
        data: {
          addresses: id
            ? saved.map((item) => (item.id === id ? { ...address, id } : item))
            : [...saved, address],
        },
      });
      return Response.json({ success: true });
    }
    if (input.operation === "delete-address") {
      const saved = user.addresses ?? [];
      const id = text("id", 100);
      if (!id || !saved.some((item) => item.id === id))
        return Response.json({ error: "No encontramos esa dirección." }, { status: 404 });
      await payload.update({
        collection: "users",
        id: user.id,
        user,
        overrideAccess: false,
        data: { addresses: saved.filter((item) => item.id !== id) },
      });
      return Response.json({ success: true });
    }
    if (input.operation === "order") {
      if (
        !Array.isArray(input.items) ||
        input.items.length < 1 ||
        input.items.length > 30 ||
        !["home", "pickup", "point"].includes(input.delivery) ||
        !["transfer", "card", "mercadopago"].includes(input.payment) ||
        (input.payment === "mercadopago" && !mpConfigured())
      ) {
        return Response.json({ error: "Revisá los datos de tu pedido." }, { status: 400 });
      }
      const items = input.items.map((item: { product?: unknown; quantity?: unknown }) => {
        if (
          (typeof item.product !== "string" && typeof item.product !== "number") ||
          !Number.isInteger(item.quantity) ||
          Number(item.quantity) < 1 ||
          Number(item.quantity) > 20
        )
          throw new Error("Invalid cart");
        return { product: item.product, quantity: Number(item.quantity) };
      });
      const order = await placeOrder(payload, user, {
        items,
        delivery: input.delivery,
        address: text("address", 350),
        carrier: input.carrier === "andreani" ? "andreani" : "correo",
        postalCode: text("postalCode", 12),
        pickupPoint: text("pickupPoint", 60),
        payment: input.payment,
      });
      if (input.payment === "mercadopago") {
        try {
          const redirect = await payOrder(order.id, new URL(request.url).origin);
          return Response.json({ success: true, orderId: order.id, redirect });
        } catch (error) {
          // El pedido ya está guardado: se puede pagar después desde Mi cuenta
          return Response.json(
            {
              orderId: order.id,
              error:
                (error instanceof MercadoPagoError
                  ? error.message
                  : "No pudimos abrir Mercado Pago.") +
                " Tu pedido quedó guardado y lo podés pagar desde Mi cuenta.",
            },
            { status: 502 },
          );
        }
      }
      return Response.json({ success: true, orderId: order.id, total: order.total });
    }
    return Response.json({ error: "Operación no disponible." }, { status: 400 });
  } catch (error) {
    if (error instanceof StockError)
      return Response.json({ error: error.message }, { status: 409 });
    return Response.json(
      {
        error:
          "No pudimos completar la operación. Revisá tus datos; si ya tenés cuenta, intentá iniciar sesión.",
      },
      { status: 400 },
    );
  }
}
