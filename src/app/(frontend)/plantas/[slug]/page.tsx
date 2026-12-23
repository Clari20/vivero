import { getProduct, getProducts } from "@/lib/catalog";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { AddButton } from "@/components/catalog-ui";
import { productImage } from "@/lib/product-image";
import { LOW_STOCK, unitsLeft } from "@/lib/stock";
import { Icon } from "@/components/icons";
import { hasCare, includesPot } from "@/lib/text";
import { ShippingEstimator } from "@/components/shipping";

export async function generateStaticParams() {
  return (await getProducts()).map((product) => ({ slug: product.slug }));
}
export default async function PlantPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const image = productImage(product);
  const plant = hasCare(product.category);
  const money = (n: number) => "$" + new Intl.NumberFormat("es-AR").format(n);
  return (
    <main className="mx-auto max-w-[1250px] px-6 pb-20 pt-8">
      <div className="mb-8 flex gap-3 text-[11px] text-[var(--muted)]">
        <Link href="/">Inicio</Link> / <Link href="/tienda">Plantas</Link> / {product.name}
      </div>
      <div className="grid gap-10 md:grid-cols-2 md:gap-20">
        <div className="relative aspect-square overflow-hidden rounded-[20px] bg-[var(--soft)]">
          {image && (
            <Image
              src={image}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 768px) 90vw, 45vw"
              className="object-cover"
            />
          )}
        </div>
        <div className="py-4">
          <p className="mb-4 text-[10px] uppercase tracking-[2px] text-[var(--accent)]">
            {product.category} · Crecer hace bien
          </p>
          <h1 className="font-serif text-5xl sm:text-6xl">{product.name}</h1>
          <p className="mt-3 text-sm italic text-[var(--muted)]">{product.botanical}</p>
          <div className="my-6 flex items-center gap-4 text-2xl">
            {money(product.price)}
            {product.oldPrice && (
              <span className="text-base text-[var(--muted)] line-through">
                {money(product.oldPrice)}
              </span>
            )}
          </div>
          <p className="text-sm leading-7 text-[var(--muted)]">{product.description}</p>
          {plant ? (
            <div className="my-7 grid grid-cols-2 gap-4 border-y border-[var(--line)] py-5">
              {[
                ["sun", product.light],
                ["water", product.water],
                ["sprout", product.easy ? "Ideal para empezar" : "Cuidados especiales"],
                [
                  "heart",
                  product.petFriendly ? "Apta para mascotas" : "Mantener lejos de mascotas",
                ],
              ].map(([icon, label]) => (
                <p className="flex items-center gap-3 text-[11px]" key={icon}>
                  <Icon name={icon!} width="20" className="shrink-0 text-[var(--accent)]" />
                  {label}
                </p>
              ))}
            </div>
          ) : (
            <div className="my-7 border-t border-[var(--line)]" />
          )}
          <p className="mb-3 text-center text-xs" role="status">
            {unitsLeft(product) === 0
              ? "Sin stock por ahora"
              : unitsLeft(product) <= LOW_STOCK
                ? `¡Quedan ${unitsLeft(product)} unidades!`
                : "En stock"}
          </p>
          <AddButton product={product} large />
          <p className="mt-4 text-center text-[10px] text-[var(--muted)]">
            3 cuotas sin interés
            {includesPot(product.category) && " · Maceta de la foto incluida"}
          </p>
          <div className="mt-6">
            <ShippingEstimator items={[{ product: product.id, quantity: 1 }]} />
          </div>
          {includesPot(product.category) && (
            <p className="mt-3 text-[10px] leading-5 text-[var(--muted)]">
              Cada planta es única: su forma y tamaño pueden variar ligeramente. La tuya tendrá su
              propia personalidad.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
