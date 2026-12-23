import { getProducts } from "@/lib/catalog";
import { Catalog } from "@/components/catalog-ui";
import Link from "next/link";
export const metadata = { title: "Plantas y más — Raíz" };
export default async function ShopPage() {
  const products = await getProducts();
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1360px] px-6 pb-20 pt-9 lg:px-12">
      <p className="mb-9 text-[10px] text-[var(--muted)]">
        <Link href="/">Inicio</Link>
        <span className="mx-3">/</span>Plantas y más
      </p>
      <div className="mb-12">
        <p className="mb-3 text-[10px] tracking-[2px] text-[var(--accent)]">
          UN NUEVO MIEMBRO DE LA FAMILIA
        </p>
        <h1 className="font-serif text-5xl leading-tight sm:text-6xl">
          Encontrá tu <em className="font-normal">compañera verde.</em>
        </h1>
        <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
          Para ese rincón con sol, tu escritorio o tu primer hogar. Hay una planta para vos.
        </p>
      </div>
      <Catalog products={products} />
    </main>
  );
}
