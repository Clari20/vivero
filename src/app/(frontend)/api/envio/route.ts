import { getPayloadClient } from "@/lib/payload";
import { quoteShipping } from "@/lib/shipping";

const fail = (error: string) => Response.json({ error }, { status: 400 });

// Calcula el envío con los precios y categorías guardados en la base
export async function POST(request: Request) {
  try {
    const input = await request.json();
    const items = input?.items;
    if (typeof input?.postalCode !== "string" || !Array.isArray(items) || items.length > 30)
      return fail("Revisá los datos.");
    const payload = await getPayloadClient();
    const lines = [];
    for (const item of items) {
      const quantity = Number(item?.quantity);
      if (typeof item?.product !== "string" || !(quantity >= 1 && quantity <= 20))
        return fail("Revisá los productos.");
      const product = await payload.findByID({
        collection: "products",
        id: item.product,
        overrideAccess: false,
        depth: 0,
      });
      lines.push({ category: product.category, price: product.price, quantity });
    }
    const quote = quoteShipping(input.postalCode, lines);
    if (!quote) return fail("No reconocemos ese código postal. Probá con 4 números, como 5500.");
    return Response.json({ quote });
  } catch {
    return fail("No pudimos calcular el envío.");
  }
}
