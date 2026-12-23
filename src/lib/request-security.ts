export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    const configured = process.env.NEXT_PUBLIC_SITE_URL;
    if (configured && parsed.origin === new URL(configured).origin) return true;
    return parsed.host === (request.headers.get("x-forwarded-host") ?? request.headers.get("host"));
  } catch {
    return false;
  }
}
