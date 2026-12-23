import { askGemini, geminiConfigured, GeminiError, type ChatMessage } from "@/lib/gemini";
import { sameOrigin } from "@/lib/request-security";

export const maxDuration = 30;

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function GET() {
  return Response.json({ enabled: geminiConfigured() });
}

// Límite simple por visitante: 20 mensajes cada 10 minutos
const hits = new Map<string, number[]>();
function limited(request: Request) {
  const who = (request.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(who) ?? []).filter((time) => now - time < 10 * 60 * 1000);
  recent.push(now);
  hits.set(who, recent);
  if (hits.size > 500)
    for (const [key, times] of hits) if (now - times[times.length - 1] > 600000) hits.delete(key);
  return recent.length > 20;
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Solicitud no permitida.", 403);
  if (!geminiConfigured()) return fail("El asistente todavía no está activado.", 503);
  let input: { messages?: unknown };
  try {
    input = await request.json();
  } catch {
    return fail("Revisá el mensaje.", 400);
  }
  const raw = input.messages;
  if (!Array.isArray(raw) || !raw.length || raw.length > 40) return fail("Revisá el mensaje.", 400);
  const messages: ChatMessage[] = [];
  for (const item of raw) {
    if (
      !item ||
      (item.role !== "user" && item.role !== "model") ||
      typeof item.text !== "string" ||
      !item.text.trim() ||
      item.text.length > 600
    )
      return fail("Revisá el mensaje (hasta 600 caracteres).", 400);
    messages.push({ role: item.role, text: item.text.trim() });
  }
  const recent = messages.slice(-10);
  while (recent.length && recent[0].role !== "user") recent.shift();
  if (!recent.length || recent[recent.length - 1].role !== "user")
    return fail("Revisá el mensaje.", 400);
  if (limited(request))
    return fail("Escribiste muchos mensajes seguidos. Esperá unos minutos.", 429);
  try {
    return Response.json({ reply: await askGemini(recent) });
  } catch (error) {
    if (error instanceof GeminiError) return fail(error.message, error.status);
    console.error(error);
    return fail("El asistente no está disponible por ahora.", 502);
  }
}
