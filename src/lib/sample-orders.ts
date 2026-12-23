import { randomBytes } from "crypto";
import type { Payload } from "payload";
import { quoteShipping } from "./shipping";

const DOMAIN = "@ejemplo.invalid";
const context = { seed: true };

export async function createSampleOrders(payload: Payload) {
  const existing = await payload.count({
    overrideAccess: true,
    collection: "orders",
    where: { sample: { equals: true } },
  });
  if (existing.totalDocs) throw new Error("Los pedidos de ejemplo ya están cargados.");
  const products = (
    await payload.find({
      overrideAccess: true,
      collection: "products",
      pagination: false,
      depth: 0,
    })
  ).docs;
  if (!products.length) throw new Error("No hay productos cargados.");
  const pick = (n: number) => Math.floor(Math.random() * n);
  const daysAgo = (days: number) =>
    new Date(Date.now() - days * 86_400_000 - pick(3_600_000)).toISOString();
  const owners: string[] = [];
  for (let i = 1; i <= 12; i++) {
    const user = await payload.create({
      overrideAccess: true,
      collection: "users",
      data: {
        name: `Cliente de ejemplo ${i}`,
        email: `muestra-${i}${DOMAIN}`,
        password: randomBytes(24).toString("hex"),
        createdAt: daysAgo(pick(90)),
      },
      context,
    });
    owners.push(String(user.id));
  }
  for (let i = 0; i < 90; i++) {
    const chosen = new Set<number>();
    const wanted = 1 + pick(3);
    while (chosen.size < Math.min(wanted, products.length)) chosen.add(pick(products.length));
    const items = [...chosen].map((index) => ({
      product: products[index].id,
      quantity: 1 + (Math.random() < 0.2 ? 1 : 0),
      unitPrice: products[index].price,
    }));
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const chance = Math.random();
    const delivery = chance < 0.55 ? "home" : chance < 0.75 ? "point" : "pickup";
    const postalCode = ["1414", "1900", "2000", "5000", "5500", "4000", "8300"][pick(7)];
    const quote = quoteShipping(
      postalCode,
      items.map((item) => ({
        category: "interior",
        price: item.unitPrice,
        quantity: item.quantity,
      })),
    )!;
    const option = (delivery === "point" ? quote.points : quote.home)[pick(2)];
    const shippingCost = delivery === "pickup" ? 0 : option.cost;
    const age = pick(90);
    await payload.create({
      overrideAccess: true,
      collection: "orders",
      data: {
        stage: age > 12 ? "entregado" : age > 4 ? "enviado" : "preparando",
        owner: owners[pick(owners.length)],
        items,
        delivery,
        address: delivery === "home" ? "Dirección de ejemplo 123" : "",
        carrier: delivery === "pickup" ? null : option.carrier,
        postalCode: delivery === "pickup" ? null : postalCode,
        shippingCost,
        payment: Math.random() < 0.55 ? "card" : "transfer",
        status: "demo",
        sample: true,
        total: subtotal + shippingCost,
        createdAt: daysAgo(age),
      },
      context,
    });
  }
}

export async function deleteSampleOrders(payload: Payload) {
  await payload.delete({
    overrideAccess: true,
    collection: "orders",
    where: { sample: { equals: true } },
    context,
  });
  const users = await payload.find({
    overrideAccess: true,
    collection: "users",
    pagination: false,
    where: { email: { like: DOMAIN } },
  });
  const ids = users.docs
    .filter((user) => /^muestra-\d+@ejemplo\.invalid$/.test(user.email))
    .map((user) => user.id);
  if (ids.length)
    await payload.delete({
      overrideAccess: true,
      collection: "users",
      where: { id: { in: ids } },
      context,
    });
}
