import { currentAdmin, loginAdmin, setupAllowed } from "@/lib/admin-auth";
import { appAuth } from "@/lib/app-auth";
import { getPayloadClient } from "@/lib/payload";
import { sameOrigin } from "@/lib/request-security";
import { createSampleOrders, deleteSampleOrders } from "@/lib/sample-orders";
import { stages, type Stage } from "@/lib/order-stage";

const fail = (error: string, status: number) => Response.json({ error }, { status });

// La tienda lo usa para mostrar la barra de administración
export async function GET() {
  const admin = await currentAdmin();
  return Response.json(
    { admin: admin?.email ?? null },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json"))
    return fail("Solicitud inválida.", 415);
  if (!sameOrigin(request)) return fail("Origen no permitido.", 403);
  let input: Record<string, unknown>;
  try {
    input = await request.json();
  } catch {
    return fail("Solicitud inválida.", 400);
  }
  const operation = input?.operation;
  if (operation === "login" || operation === "setup") {
    const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const password = typeof input.password === "string" ? input.password : "";
    if (!email || !password || password.length > 128)
      return fail("Completá el email y la contraseña.", 400);
    try {
      if (operation === "setup") {
        if (!(await setupAllowed())) return fail("Ya existe un administrador.", 403);
        if (password.length < 10) return fail("Usá al menos 10 caracteres.", 400);
        const payload = await getPayloadClient();
        await payload.create({
          overrideAccess: true,
          collection: "admins",
          data: { email, password },
        });
      }
      await loginAdmin(email, password);
      await appAuth.login(email, password).catch(() => appAuth.logout());
      return Response.json({ success: true });
    } catch {
      return fail(
        operation === "setup"
          ? "No se pudo crear la cuenta. Revisá el email."
          : "Email o contraseña incorrectos. Tras varios intentos hay que esperar unos minutos.",
        401,
      );
    }
  }
  if (!(await currentAdmin())) return fail("Iniciá sesión como administrador.", 401);
  if (operation === "order-stage" || operation === "stock") {
    const id = typeof input.id === "string" ? input.id : "";
    const stage = stages.find((value) => value === input.stage) as Stage | undefined;
    const stock = input.stock;
    const validStock = Number.isInteger(stock) && Number(stock) >= 0 && Number(stock) <= 100000;
    if (!id || (operation === "order-stage" ? !stage : !validStock))
      return fail("Revisá el dato ingresado.", 400);
    try {
      const payload = await getPayloadClient();
      if (operation === "order-stage")
        await payload.update({ collection: "orders", id, data: { stage }, overrideAccess: true });
      else
        await payload.update({
          collection: "products",
          id,
          data: { stock: Number(stock) },
          overrideAccess: true,
        });
      return Response.json({ success: true });
    } catch (error) {
      console.error(error);
      return fail("No se pudo guardar el cambio.", 500);
    }
  }
  if (operation !== "sample-create" && operation !== "sample-delete")
    return fail("Operación no disponible.", 400);
  try {
    const payload = await getPayloadClient();
    if (operation === "sample-create") await createSampleOrders(payload);
    else await deleteSampleOrders(payload);
    return Response.json({ success: true });
  } catch (error) {
    console.error(error);
    return fail("No se pudieron actualizar los datos de ejemplo.", 500);
  }
}
