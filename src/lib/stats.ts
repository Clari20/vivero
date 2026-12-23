import { countsAsSale } from "./payment";
import type { Order, Product } from "@/payload-types";

const DAY = 86_400_000;
// Fecha (AAAA-MM-DD) según la hora de Argentina
export const dayKey = (date: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(date);

export const periodStart = (days: number, now = new Date()) =>
  new Date(`${dayKey(new Date(now.getTime() - (days - 1) * DAY))}T00:00:00-03:00`);

export const categoryLabels: Record<string, string> = {
  interior: "Interior",
  exterior: "Exterior",
  macetas: "Macetas",
  accesorios: "Accesorios",
  plantines: "Plantines",
  semillas: "Semillas",
  enredaderas: "Enredaderas",
  otros: "Producto borrado",
};

export function summarize(orders: Order[], days: number, now = new Date()) {
  const start = periodStart(days, now);
  const daily = new Map<string, { sales: number; orders: number }>();
  for (let i = 0; i < days; i++)
    daily.set(dayKey(new Date(start.getTime() + i * DAY)), { sales: 0, orders: 0 });
  const categories = new Map<string, number>();
  const products = new Map<string, { name: string; units: number; sales: number }>();
  const delivery = { home: 0, pickup: 0, point: 0 };
  const payment = { card: 0, transfer: 0, mercadopago: 0 };
  let sales = 0;
  let count = 0;
  for (const order of orders) {
    const day = daily.get(dayKey(new Date(order.createdAt)));
    if (!day || !countsAsSale(order)) continue;
    const total = order.total ?? 0;
    day.sales += total;
    day.orders += 1;
    sales += total;
    count += 1;
    delivery[order.delivery] += 1;
    payment[order.payment] += 1;
    for (const item of order.items) {
      const product = typeof item.product === "object" ? (item.product as Product) : null;
      const category = product?.category ?? "otros";
      categories.set(category, (categories.get(category) ?? 0) + item.quantity);
      const key = product ? String(product.id) : "otros";
      const entry = products.get(key) ?? {
        name: product?.name ?? "Producto borrado",
        units: 0,
        sales: 0,
      };
      entry.units += item.quantity;
      entry.sales += item.quantity * (item.unitPrice ?? 0);
      products.set(key, entry);
    }
  }
  return {
    sales,
    count,
    average: count ? sales / count : 0,
    daily: [...daily].map(([date, value]) => ({ date, ...value })),
    categories: [...categories]
      .map(([key, units]) => ({ label: categoryLabels[key] ?? key, value: units }))
      .sort((a, b) => b.value - a.value),
    top: [...products.values()].sort((a, b) => b.units - a.units || b.sales - a.sales).slice(0, 5),
    delivery,
    payment,
  };
}
