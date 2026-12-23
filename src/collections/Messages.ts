import type { CollectionConfig } from "payload";
const admin = ({ req }: { req: { user?: { collection?: string } | null } }) =>
  req.user?.collection === "admins";
export const Messages: CollectionConfig = {
  slug: "messages",
  labels: { singular: "Consulta", plural: "Consultas" },
  admin: { useAsTitle: "email", group: "Tienda" },
  access: { create: () => true, read: admin, update: admin, delete: admin },
  fields: [
    { name: "name", type: "text", required: true, maxLength: 100 },
    { name: "email", type: "email", required: true },
    { name: "message", type: "textarea", required: true, minLength: 10, maxLength: 3000 },
  ],
};
