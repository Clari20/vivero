import type { Access, CollectionConfig } from "payload";
import { STORE, quoteShipping, type ShippingLine } from "../lib/shipping";
import { stages } from "../lib/order-stage";
const own: Access = ({ req }) =>
  req.user?.collection === "admins"
    ? true
    : req.user?.collection === "users"
      ? { owner: { equals: req.user.id } }
      : false;
const admin = ({ req }: { req: { user?: { collection?: string } | null } }) =>
  req.user?.collection === "admins";
export const Orders: CollectionConfig = {
  slug: "orders",
  labels: { singular: "Pedido de demostración", plural: "Pedidos de demostración" },
  admin: { group: "Tienda" },
  access: {
    // Los pedidos se crean solo desde la tienda, que controla el stock
    create: () => false,
    read: own,
    update: admin,
    delete: admin,
  },
  hooks: {
    beforeChange: [
      async ({ data, req, operation }) => {
        if (!data || operation !== "create") return data;
        // Los pedidos de ejemplo solo se crean desde el servidor (panel)
        if (req.context?.seed) return data;
        if (req.user?.collection !== "users")
          throw new Error("Iniciá sesión para crear un pedido.");
        data.owner = req.user.id;
        // La fecha la pone el servidor, no el cliente
        data.createdAt = new Date().toISOString();
        if (!Array.isArray(data.items) || !data.items.length || data.items.length > 30)
          throw new Error("Revisá los productos del carrito.");
        let total = 0;
        const lines: ShippingLine[] = [];
        for (const item of data.items) {
          if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20)
            throw new Error("Cantidad inválida.");
          const plant = await req.payload.findByID({
            collection: "products",
            id: item.product,
            req,
            overrideAccess: false,
            user: req.user,
          });
          if (!plant.available) throw new Error("Una de las plantas no está disponible.");
          item.unitPrice = plant.price;
          total += plant.price * item.quantity;
          lines.push({ category: plant.category, price: plant.price, quantity: item.quantity });
        }
        // El costo y la dirección del punto de retiro los calcula el servidor
        if (data.delivery === "pickup") {
          data.shippingCost = 0;
          data.address = STORE.address;
          data.carrier = null;
          data.postalCode = null;
          data.pickupPoint = null;
        } else {
          const quote = quoteShipping(String(data.postalCode ?? ""), lines);
          if (!quote) throw new Error("Código postal no reconocido.");
          if (data.delivery === "point") {
            const point = quote.points.find((option) => option.id === data.pickupPoint);
            if (!point) throw new Error("Elegí un punto de retiro de tu provincia.");
            data.carrier = point.carrier;
            data.address = `${point.name}: ${point.address}`;
            data.shippingCost = point.cost;
          } else {
            const option = quote.home.find((value) => value.carrier === data.carrier);
            if (!option) throw new Error("Elegí una empresa de envío.");
            data.pickupPoint = null;
            data.shippingCost = option.cost;
          }
        }
        data.total = total + data.shippingCost;
        data.status = data.payment === "mercadopago" ? "pending" : "demo";
        data.stage = "preparando";
        return data;
      },
    ],
  },
  fields: [
    {
      name: "owner",
      type: "relationship",
      relationTo: "users",
      required: true,
      access: { create: () => false, update: () => false },
    },
    {
      name: "items",
      type: "array",
      required: true,
      minRows: 1,
      maxRows: 30,
      fields: [
        { name: "product", type: "relationship", relationTo: "products", required: true },
        { name: "quantity", type: "number", required: true, min: 1, max: 20 },
        { name: "unitPrice", type: "number", access: { create: () => false, update: () => false } },
      ],
    },
    { name: "delivery", type: "select", required: true, options: ["home", "pickup", "point"] },
    { name: "carrier", label: "Empresa de envío", type: "select", options: ["correo", "andreani"] },
    { name: "postalCode", label: "Código postal", type: "text", maxLength: 12 },
    { name: "pickupPoint", label: "Punto de retiro", type: "text", maxLength: 60 },
    {
      name: "shippingCost",
      label: "Costo de envío",
      type: "number",
      access: { create: () => false, update: () => false },
    },
    {
      name: "address",
      type: "text",
      maxLength: 350,
      validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
        siblingData.delivery === "home" && (typeof value !== "string" || value.length < 8)
          ? "Ingresá una dirección completa."
          : true,
    },
    {
      name: "payment",
      type: "select",
      required: true,
      options: ["transfer", "card", "mercadopago"],
    },
    {
      name: "status",
      type: "select",
      defaultValue: "demo",
      options: ["demo", "pending", "paid", "rejected"],
      access: { create: () => false, update: admin },
    },
    {
      name: "mpPaymentId",
      label: "N.º de pago en Mercado Pago",
      type: "text",
      access: { create: () => false, update: () => false },
    },
    {
      name: "stage",
      label: "Estado del pedido",
      type: "select",
      required: true,
      defaultValue: "preparando",
      options: stages.map((value) => ({
        value,
        label: value[0].toUpperCase() + value.slice(1),
      })),
      access: { create: () => false, update: admin },
    },
    {
      name: "sample",
      label: "Pedido de ejemplo",
      type: "checkbox",
      defaultValue: false,
      access: { create: () => false, update: () => false },
    },
    { name: "total", type: "number", access: { create: () => false, update: () => false } },
  ],
};
