import fs from "fs";
import path from "path";
import type { Payload } from "payload";
import type { Product } from "@/payload-types";
import products from "./seed-products.json";

// Subí este número cuando se agreguen productos a seed-products.json
export const CATALOG_VERSION = 2;

// Agrega los productos nuevos una sola vez, sin tocar los que ya existen
export async function seedProducts(payload: Payload) {
  if ((await payload.kv.get<number>("raiz-catalog")) === CATALOG_VERSION) return;
  const existing = await payload.find({
    overrideAccess: true,
    collection: "products",
    pagination: false,
    depth: 0,
  });
  const slugs = new Set(existing.docs.map((product) => product.slug));
  const missing = products.filter((product) => !slugs.has(product.slug));
  for (const product of missing) {
    const filePath = path.resolve(process.cwd(), `public/images/${product.slug}.webp`);
    if (!fs.existsSync(filePath)) throw new Error(`Falta la imagen ${filePath}`);
    const image = await payload.create({
      overrideAccess: true,
      collection: "media",
      data: { alt: product.name },
      // Tipo de archivo explícito: no depende de que el servidor lo detecte
      file: {
        name: `${product.slug}.webp`,
        data: fs.readFileSync(filePath),
        mimetype: "image/webp",
        size: fs.statSync(filePath).size,
      },
      context: { seed: true },
    });
    await payload.create({
      overrideAccess: true,
      collection: "products",
      data: {
        ...product,
        category: product.category as Product["category"],
        image: image.id,
        available: true,
        stock: 20,
      },
      context: { seed: true },
    });
  }
  await payload.kv.set("raiz-catalog", CATALOG_VERSION);
  payload.logger.info(`Catálogo actualizado: ${missing.length} productos nuevos.`);
}

// Vuelve a subir las fotos de muestra que quedaron dañadas (por ejemplo, por Git LFS): compara
// el tamaño guardado con el de la imagen que viene en el proyecto. No toca fotos que cargaste vos.
export async function repairSeedImages(payload: Payload) {
  const found = await payload.find({
    overrideAccess: true,
    collection: "products",
    pagination: false,
    depth: 1,
  });
  let repaired = 0;
  for (const product of found.docs) {
    const image = typeof product.image === "object" ? product.image : null;
    if (!image?.filename) continue;
    // Las fotos de muestra se llaman <producto>.webp (con un número si el nombre ya existía)
    if (image.filename.replace(/-\d+(?=\.webp$)/, "") !== `${product.slug}.webp`) continue;
    const filePath = path.resolve(process.cwd(), `public/images/${product.slug}.webp`);
    if (!fs.existsSync(filePath)) continue;
    const size = fs.statSync(filePath).size;
    if (image.filesize === size) continue;
    await payload.update({
      overrideAccess: true,
      collection: "media",
      id: image.id,
      data: {},
      file: {
        name: `${product.slug}.webp`,
        data: fs.readFileSync(filePath),
        mimetype: "image/webp",
        size,
      },
      context: { seed: true },
    });
    repaired++;
  }
  if (repaired) payload.logger.info(`Fotos de muestra reparadas: ${repaired}.`);
}
