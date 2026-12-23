import { getPayloadClient } from "@/lib/payload";
import { sameOrigin } from "@/lib/request-security";
export async function POST(request: Request) {
  try {
    if (!sameOrigin(request))
      return Response.json({ error: "Origen no permitido." }, { status: 403 });
    if (!request.headers.get("content-type")?.includes("application/json"))
      return Response.json({ error: "Solicitud inválida." }, { status: 415 });
    const input = await request.json();
    const name = typeof input.name === "string" ? input.name.trim() : "";
    const email = typeof input.email === "string" ? input.email.trim() : "";
    const message = typeof input.message === "string" ? input.message.trim() : "";
    if (
      name.length < 2 ||
      name.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      message.length < 10 ||
      message.length > 3000
    ) {
      return Response.json(
        { error: "Completá tu nombre, un email válido y un mensaje de 10 a 3000 caracteres." },
        { status: 400 },
      );
    }
    const payload = await getPayloadClient();
    await payload.create({
      collection: "messages",
      overrideAccess: false,
      data: { name, email, message },
    });
    return Response.json({ success: true });
  } catch {
    return Response.json(
      { error: "No pudimos guardar tu consulta. Intentá de nuevo." },
      { status: 500 },
    );
  }
}
