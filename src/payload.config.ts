import { randomBytes } from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { es } from "@payloadcms/translations/languages/es";
import { Admins } from "./collections/Admins";
import { Media } from "./collections/Media";
import { Folders } from "./collections/Folders";
import { Tags } from "./collections/Tags";
import { Products } from "./collections/Products";
import { Users } from "./collections/Users";
import { Messages } from "./collections/Messages";
import { Orders } from "./collections/Orders";
import { emailConfigured, resendAdapter } from "./lib/email";
import { seedProducts } from "./lib/seed";
import { ensureDevAdmin } from "./lib/dev-admin";

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Clave privada para las sesiones: se genera sola la primera vez y no se comparte
function secret() {
  if (process.env.PAYLOAD_SECRET) return process.env.PAYLOAD_SECRET;
  // Publicada en internet no hay archivo local: la clave tiene que venir de las variables
  if (process.env.VERCEL || process.env.NODE_ENV === "production")
    throw new Error("Falta la variable PAYLOAD_SECRET (una clave larga y privada).");
  const file = path.resolve(process.cwd(), ".secret");
  if (!fs.existsSync(file))
    fs.writeFileSync(file, randomBytes(32).toString("hex"), { mode: 0o600 });
  return fs.readFileSync(file, "utf8").trim();
}

// En tu compu la base es un archivo; publicada en Vercel es una base remota (Turso)
const databaseUrl =
  process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || "file:./vivero.db";
if (process.env.VERCEL && databaseUrl.startsWith("file:"))
  throw new Error("Falta la variable DATABASE_URL (la dirección de tu base de datos en Turso).");
const databaseToken = process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN;

export default buildConfig({
  secret: secret(),
  db: sqliteAdapter({
    client: { url: databaseUrl, ...(databaseToken ? { authToken: databaseToken } : {}) },
    idType: "uuid",
    migrationDir: path.resolve(dirname, "migrations"),
  }),
  // Con la variable BLOB_READ_WRITE_TOKEN las imágenes se guardan en Vercel Blob
  storage: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: { disablePayloadAccessControl: true } },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
  admin: {
    user: Admins.slug,
    importMap: { baseDir: path.resolve(dirname) },
  },
  i18n: { fallbackLanguage: "es", supportedLanguages: { es } },
  collections: [Admins, Media, Folders, Tags, Products, Users, Messages, Orders],
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  onInit: async (payload) => {
    // Publicada, el catálogo y el administrador se preparan en el build (src/scripts/preparar.ts)
    if (process.env.NODE_ENV === "production" || process.env.VERCEL) return;
    await seedProducts(payload);
    await ensureDevAdmin(payload);
  },
  ...(emailConfigured() ? { email: resendAdapter } : {}),
});
