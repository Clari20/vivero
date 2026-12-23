import type { CollectionConfig } from "payload";
import { adminOnly } from "../lib/access";

export const Tags: CollectionConfig = {
  slug: "tags",
  admin: {
    useAsTitle: "name",
  },
  tags: true,
  access: { read: adminOnly, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
    },
  ],
};
