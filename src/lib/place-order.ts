import "server-only";
import type { Payload } from "payload";
import type { Order, User } from "@/payload-types";
import { unitsLeft } from "./stock";

export class StockError extends Error {}

// Los pedidos se procesan de a uno para que dos compras no usen la misma unidad.
// Alcanza porque la tienda corre en un solo proceso.
let queue: Promise<unknown> = Promise.resolve();
function oneAtATime<T>(task: () => Promise<T>) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

type OrderData = Pick<
  Order,
  "items" | "delivery" | "address" | "carrier" | "postalCode" | "pickupPoint" | "payment"
>;

export function placeOrder(payload: Payload, user: User, data: OrderData) {
  return oneAtATime(async () => {
    const wanted = new Map<string, number>();
    for (const item of data.items) {
      const id = String(item.product);
      wanted.set(id, (wanted.get(id) ?? 0) + item.quantity);
    }
    const updates: { id: string; stock: number }[] = [];
    for (const [id, quantity] of wanted) {
      const product = await payload.findByID({
        collection: "products",
        id,
        depth: 0,
        overrideAccess: true,
      });
      const left = unitsLeft(product);
      if (quantity > left)
        throw new StockError(
          left
            ? `De ${product.name} quedan ${left} unidades. Ajustá la cantidad en tu carrito.`
            : `${product.name} se quedó sin stock. Quitalo del carrito para continuar.`,
        );
      updates.push({ id, stock: left - quantity });
    }
    // El control de permisos ya se hizo: user es el cliente con sesión iniciada
    const order = await payload.create({
      collection: "orders",
      user: { ...user, collection: "users" },
      overrideAccess: true,
      data: { ...data, owner: user.id, stage: "preparando" },
    });
    for (const { id, stock } of updates)
      await payload.update({ collection: "products", id, data: { stock }, overrideAccess: true });
    return order;
  });
}
