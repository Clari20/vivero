import "server-only";
import { cookies } from "next/headers";
import { JWTAuthentication } from "payload";
import { getPayloadClient } from "./payload";

export function createAppAuth(appUserCollection: "users") {
  return {
    async currentUser() {
      const token = (await cookies()).get("app-session")?.value;
      if (!token) return null;
      const payload = await getPayloadClient();
      const headers = new Headers({ Authorization: `JWT ${token}`, DisableAutologin: "true" });
      const result = await payload.auth({ headers });
      // Managed Admin auth can omit the native app-user strategy from its registry.
      // Use Payload's own verifier, including its session and expiry checks.
      const user = result.user ?? (await JWTAuthentication({ headers, payload })).user;
      return user?.collection === appUserCollection ? user : null;
    },
    async login(email: string, password: string) {
      const payload = await getPayloadClient();
      const result = await payload.login({
        collection: appUserCollection,
        data: { email, password },
      });
      if (!result.token) throw new Error("No se pudo iniciar sesión.");
      const secure =
        process.env.NODE_ENV === "production" ||
        process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https:") === true;
      (await cookies()).set("app-session", result.token, {
        httpOnly: true,
        secure,
        sameSite: secure ? "none" : "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    },
    async logout() {
      (await cookies()).delete("app-session");
    },
  };
}
export const appAuth = createAppAuth("users");
