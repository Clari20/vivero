export const LOW_STOCK = 5;

// Unidades que se pueden vender ahora
export const unitsLeft = (product: { available?: boolean | null; stock?: number | null }) =>
  product.available === false ? 0 : (product.stock ?? 0);
