import type { Access, CollectionConfig } from "payload";

const own: Access = ({ req }) =>
  req.user?.collection === "admins"
    ? true
    : req.user?.collection === "users"
      ? { id: { equals: req.user.id } }
      : false;

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Cliente", plural: "Clientes" },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7,
    forgotPassword: {
      generateEmailSubject: () => "Recuperá tu contraseña de Raíz",
      generateEmailHTML: (args) => {
        // La dirección sale de la configuración, nunca de la solicitud
        const url = new URL("/restablecer", process.env.NEXT_PUBLIC_SITE_URL);
        url.searchParams.set("token", args?.token ?? "");
        return `<p>Pediste cambiar tu contraseña.</p>
<p><a href="${url.toString()}">Elegir una contraseña nueva</a></p>
<p>El enlace vence en una hora. Si no fuiste vos, ignorá este mensaje.</p>`;
      },
    },
  },
  admin: { useAsTitle: "email", group: "Tienda" },
  access: { create: () => true, read: own, update: own, delete: own, admin: () => false },
  fields: [
    { name: "name", type: "text", required: true, maxLength: 100 },
    {
      name: "addresses",
      label: "Direcciones",
      type: "array",
      maxRows: 5,
      fields: [
        { name: "label", type: "text", required: true, maxLength: 50 },
        { name: "street", type: "text", required: true, maxLength: 150 },
        { name: "city", type: "text", required: true, maxLength: 100 },
        { name: "postalCode", type: "text", required: true, maxLength: 12 },
      ],
    },
  ],
};
