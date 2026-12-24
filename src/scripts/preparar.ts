// Se ejecuta en cada publicación (npm run build): deja listos el catálogo y el administrador
import { getPayload } from "payload";
import config from "@payload-config";
import { repairSeedImages, seedProducts } from "../lib/seed";
import { ensureEnvAdmin } from "../lib/dev-admin";

// Publicada, las imágenes tienen que ir a Vercel Blob: el disco de Vercel no se conserva
if (process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN)
  throw new Error(
    "Falta el almacenamiento de imágenes: creá un Blob público en la pestaña Storage de Vercel y volvé a publicar.",
  );

const payload = await getPayload({ config: await config });
await seedProducts(payload);
await repairSeedImages(payload);
await ensureEnvAdmin(payload);
payload.logger.info("Catálogo y administrador listos.");
process.exit(0);
