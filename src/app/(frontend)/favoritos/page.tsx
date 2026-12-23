import { getProducts } from "@/lib/catalog";
import { Favorites } from "@/components/favorites";

export const metadata = { title: "Mis favoritos — Raíz" };

export default async function FavoritesPage() {
  const products = await getProducts();
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1360px] px-6 pb-20 pt-10 lg:px-12">
      <h1 className="font-serif text-5xl">
        Tus <em className="font-normal">favoritos.</em>
      </h1>
      <p className="mb-10 mt-4 text-sm text-[var(--muted)]">Quedan guardados en este navegador.</p>
      <Favorites products={products} />
    </main>
  );
}
