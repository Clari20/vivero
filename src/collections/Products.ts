import type { CollectionConfig } from "payload";
import { catalogChanged, catalogDeleted } from "../lib/catalog-invalidation";

const admin = ({ req }: { req: { user?: { collection?: string } | null } }) =>
  req.user?.collection === "admins";

export const Products: CollectionConfig = {
  slug: "products",
  labels: { singular: "Producto", plural: "Productos" },
  admin: { useAsTitle: "name", group: "Vivero", defaultColumns: ["name", "category", "price"] },
  access: { read: () => true, create: admin, update: admin, delete: admin },
  hooks: { afterChange: [catalogChanged], afterDelete: [catalogDeleted] },
  fields: [
    { name: "name", label: "Nombre", type: "text", required: true },
    { name: "slug", type: "slug", useAsSlug: "name" },
    { name: "botanical", label: "Nombre botánico", type: "text", required: true },
    { name: "description", label: "Descripción", type: "textarea", required: true },
    { name: "image", label: "Fotografía", type: "upload", relationTo: "media", required: true },
    {
      name: "category",
      label: "Categoría",
      type: "select",
      required: true,
      options: [
        { label: "Interior", value: "interior" },
        { label: "Exterior", value: "exterior" },
        { label: "Macetas", value: "macetas" },
        { label: "Accesorios", value: "accesorios" },
        { label: "Plantines", value: "plantines" },
        { label: "Semillas", value: "semillas" },
        { label: "Enredaderas", value: "enredaderas" },
      ],
    },
    { name: "price", label: "Precio (ARS)", type: "number", required: true, min: 1 },
    { name: "oldPrice", label: "Precio anterior", type: "number", min: 1 },
    { name: "badge", label: "Etiqueta", type: "text" },
    { name: "light", label: "Luz", type: "text", defaultValue: "Luz indirecta" },
    { name: "water", label: "Riego", type: "text", defaultValue: "Una vez por semana" },
    { name: "easy", label: "Fácil de cuidar", type: "checkbox", defaultValue: true },
    { name: "petFriendly", label: "Apta para mascotas", type: "checkbox", defaultValue: false },
    {
      name: "stock",
      label: "Unidades en stock",
      type: "number",
      required: true,
      defaultValue: 20,
      min: 0,
      validate: (value: unknown) =>
        Number.isInteger(value) && Number(value) >= 0 ? true : "Ingresá un número entero, 0 o más.",
    },
    { name: "available", label: "Disponible", type: "checkbox", defaultValue: true },
  ],
};
