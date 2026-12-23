import "server-only";
import { cookies } from "next/headers";
import { JWTAuthentication } from "payload";
import { getPayloadClient } from "./payload";

export async function currentAdmin() {
  const token = (await cookies()).get("payload-token")?.value;
  if (!token) return null;
  const payload = await getPayloadClient();
  const headers = new Headers({ Authorization: `JWT ${token}`, DisableAutologin: "true" });
  const { user } = await JWTAuthentication({ headers, payload });
  return user?.collection === "admins" ? user : null;
}

export async function loginAdmin(email: string, password: string) {
  const payload = await getPayloadClient();
  // Payload bloquea la cuenta unos minutos después de varios intentos fallidos
  const result = await payload.login({ collection: "admins", data: { email, password } });
  if (!result.token) throw new Error("No se pudo iniciar sesión.");
  (await cookies()).set("payload-token", result.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

// El primer administrador solo se puede crear en tu compu y si todavía no existe ninguno
export async function setupAllowed() {
  if (process.env.NODE_ENV === "production") return false;
  const payload = await getPayloadClient();
  return (await payload.count({ overrideAccess: true, collection: "admins" })).totalDocs === 0;
}

// Para el formulario de la tienda: si los datos son de un administrador, inicia su sesión
export async function tryAdminLogin(email: string, password: string) {
  const payload = await getPayloadClient();
  const found = await payload.count({
    overrideAccess: true,
    collection: "admins",
    where: { email: { equals: email } },
  });
  if (!found.totalDocs) return false;
  try {
    await loginAdmin(email, password);
    return true;
  } catch {
    return false;
  }
}

export async function logoutAdmin() {
  (await cookies()).delete("payload-token");
}
