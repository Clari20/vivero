import { revalidatePath, revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from "payload";

function invalidate(slugs: (string | undefined)[] = []) {
  try {
    revalidateTag("catalog", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/tienda");
    revalidatePath("/favoritos");
    revalidatePath("/test");
    revalidatePath("/panel");
    for (const slug of slugs) if (slug) revalidatePath(`/plantas/${slug}`);
  } catch (error) {
    // CLI imports have no Next request/cache context. The next build reads their writes.
    if (
      !(error instanceof Error) ||
      !/static generation store|IncrementalCache missing/i.test(error.message)
    )
      throw error;
  }
}

export const catalogChanged: CollectionAfterChangeHook = ({ doc, previousDoc, req }) => {
  if (req.context?.seed) return doc;
  invalidate([doc.slug, previousDoc?.slug]);
  return doc;
};
export const catalogDeleted: CollectionAfterDeleteHook = ({ doc }) => {
  invalidate([doc.slug]);
  return doc;
};
export const mediaChanged: CollectionAfterChangeHook = async ({ doc, req }) => {
  if (req.context?.seed) return doc;
  const products = await req.payload.find({
    collection: "products",
    overrideAccess: true,
    req,
    limit: 1000,
    where: { image: { equals: doc.id } },
    select: { slug: true },
  });
  invalidate(products.docs.map((product) => product.slug));
  return doc;
};
