import { unstable_cache } from "next/cache";
import { getPayloadClient, findBySlug } from "./payload";
import { CATALOG_VERSION } from "./seed";

export const getProducts = unstable_cache(
  async () => {
    const payload = await getPayloadClient();
    const result = await payload.find({
      collection: "products",
      overrideAccess: false,
      depth: 1,
      limit: 100,
      sort: "createdAt",
    });
    return result.docs;
  },
  // Al cambiar la versión se descarta el catálogo guardado en la actualización anterior
  [`raiz-products-stock-${CATALOG_VERSION}`],
  { tags: ["catalog"] },
);

export const getProduct = unstable_cache(
  async (slug: string) => findBySlug("products", slug),
  [`product-detail-stock-${CATALOG_VERSION}`],
  { tags: ["catalog"] },
);
