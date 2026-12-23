import type { CollectionConfig } from "payload";
import { adminOnly } from "../lib/access";

export const Folders: CollectionConfig = {
  slug: "folders",
  admin: {
    useAsTitle: "name",
  },
  folders: true,
  access: { read: adminOnly, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
    },
  ],
};
