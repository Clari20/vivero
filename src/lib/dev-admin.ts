import type { Payload } from "payload";

// Cuenta de prueba SOLO para tu computadora. No se crea si la página está publicada.
const DEV_ADMIN = { email: "admin@admin.com", password: "admin123" };

// En cada arranque deja la cuenta lista: la crea, o restablece su contraseña y la desbloquea
// Publicada: crea el primer administrador con ADMIN_EMAIL y ADMIN_PASSWORD, solo si no hay ninguno
export async function ensureEnvAdmin(payload: Payload) {
  const count = await payload.count({ collection: "admins", overrideAccess: true });
  if (count.totalDocs) return;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  // Sin administrador, cualquiera podría registrarse como tal: mejor frenar la publicación
  if (!email || !password)
    throw new Error(
      "Definí las variables ADMIN_EMAIL y ADMIN_PASSWORD para crear el administrador.",
    );
  if (password.length < 10)
    throw new Error("ADMIN_PASSWORD tiene que tener al menos 10 caracteres.");
  await payload.create({ collection: "admins", data: { email, password }, overrideAccess: true });
  payload.logger.info(`Administrador creado: ${email}`);
}

export async function ensureDevAdmin(payload: Payload) {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) return;
  const { email, password } = DEV_ADMIN;
  for (const collection of ["admins", "users"] as const) {
    const found = await payload.find({
      collection,
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    });
    const existing = found.docs[0];
    if (existing) {
      await payload.update({
        collection,
        id: existing.id,
        data: { password },
        overrideAccess: true,
      });
      await payload.unlock({ collection, data: { email, password }, overrideAccess: true });
    } else if (collection === "admins") {
      await payload.create({ collection, data: DEV_ADMIN, overrideAccess: true });
    } else {
      // Cuenta de cliente con los mismos datos, para ver y probar la tienda como comprador
      await payload.create({
        collection,
        data: { ...DEV_ADMIN, name: "Administración" },
        overrideAccess: true,
      });
    }
  }
  payload.logger.info(`Cuenta de prueba lista: ${email}`);
}
