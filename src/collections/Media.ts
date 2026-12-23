import type { CollectionConfig } from "payload";

import { adminOnly } from "../lib/access";
import { createFolderField, createTagField } from "payload";
import { mediaChanged, catalogDeleted } from "../lib/catalog-invalidation";

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Imagen", plural: "Imágenes" },
  hooks: { afterChange: [mediaChanged], afterDelete: [catalogDeleted] },
  access: {
    read: () => true,
    create: adminOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  fields: [
    {
      name: "alt",
      type: "text",
      required: true,
    },
    createFolderField({ relationTo: "folders" }),
    createTagField({ relationTo: "tags" }),
  ],
  upload: {
    modifyResponseHeaders: ({ headers }) => {
      headers.set("Cache-Control", "public, max-age=3600, s-maxage=3600");
      return headers;
    },
  },
};
