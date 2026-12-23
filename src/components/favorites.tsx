"use client";
import Link from "next/link";
import type { Product } from "@/payload-types";
import { ProductCard } from "./catalog-ui";
import { useStore } from "./store";

export function Favorites({ products }: { products: Product[] }) {
  const { favorites, favoritesReady } = useStore();
  if (!favoritesReady)
    return <p className="text-sm text-[var(--muted)]">Buscando tus favoritos...</p>;
  const selected = products.filter((product) => favorites.includes(String(product.id)));
  if (!selected.length)
    return (
      <div className="rounded-2xl border border-dashed border-[var(--line)] px-6 py-16 text-center">
        <h2 className="font-serif text-2xl">Todavía no guardaste favoritos.</h2>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Tocá el corazón de una planta para encontrarla acá.
        </p>
        <Link href="/tienda" className="mt-5 inline-block text-sm underline underline-offset-4">
          Explorar la tienda
        </Link>
      </div>
    );
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4 md:gap-x-6">
      {selected.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
