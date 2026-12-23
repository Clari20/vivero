import type { Product } from "@/payload-types";

export function productImage(product: Product) {
  return typeof product.image === "object" && product.image?.url ? product.image.url : "";
}
