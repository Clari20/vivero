"use client";
import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Product } from "@/payload-types";
import { Icon } from "./icons";
import { money, useStore } from "./store";
import { productImage } from "@/lib/product-image";
import { LOW_STOCK, unitsLeft } from "@/lib/stock";
import { hasCare, normalize } from "@/lib/text";

export function AddButton({ product, large = false }: { product: Product; large?: boolean }) {
  const { add } = useStore();
  const left = unitsLeft(product);
  return (
    <button
      disabled={!left}
      onClick={() =>
        add({
          id: product.id,
          name: product.name,
          slug: product.slug,
          price: product.price,
          image: productImage(product),
          max: Math.min(20, left),
        })
      }
      aria-label={`Agregar ${product.name} al carrito`}
      className={
        large
          ? "flex w-full items-center justify-center gap-3 rounded-full bg-[var(--forest)] px-7 py-4 text-sm text-white transition-colors hover:bg-[#467056] disabled:opacity-40"
          : "flex h-10 w-10 items-center justify-center rounded-full bg-[var(--paper)] text-[var(--ink)] shadow-sm transition-colors hover:bg-[var(--forest)] hover:text-white disabled:opacity-40"
      }
    >
      <Icon name={large ? "bag" : "plus"} width="19" height="19" />
      {large && (left ? "Sumar a mi carrito" : "Sin stock por ahora")}
    </button>
  );
}
export function ProductCard({ product }: { product: Product }) {
  const { favorites, toggleFavorite } = useStore();
  const favorite = favorites.includes(String(product.id));
  const image = productImage(product);
  return (
    <article className="group min-w-0">
      <div className="relative overflow-hidden rounded-[13px] bg-[#eae9e2]">
        <Link
          href={`/plantas/${product.slug}`}
          className="relative block aspect-[1/1.14] overflow-hidden"
        >
          {image ? (
            <Image
              src={image}
              alt={typeof product.image === "object" ? product.image.alt : product.name}
              fill
              sizes="(max-width: 640px) 48vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Icon name="sprout" width="70" height="70" />
            </div>
          )}
        </Link>
        {product.badge && (
          <span
            className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-[9px] tracking-wide ${product.oldPrice ? "bg-[#ece5d0] text-[#736542]" : "bg-[#fcfcf7e8] text-[#3c5541]"}`}
          >
            {product.badge}
          </span>
        )}
        <button
          onClick={() => toggleFavorite(String(product.id))}
          aria-label={favorite ? `Quitar ${product.name} de favoritos` : `Me gusta ${product.name}`}
          aria-pressed={favorite}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#fcfcf7cc] text-[#38503c]"
        >
          <Icon name="heart" width="16" height="16" fill={favorite ? "currentColor" : "none"} />
        </button>
        <div className="absolute bottom-4 right-4">
          <AddButton product={product} />
        </div>
        {product.easy && hasCare(product.category) && (
          <span className="absolute bottom-4 left-3 flex items-center gap-1 text-[9px] text-[#37523c]">
            <Icon name="sprout" width="13" height="13" />
            Fácil de cuidar
          </span>
        )}
      </div>
      <div className="pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <Link
            href={`/plantas/${product.slug}`}
            className="text-[14px] font-medium transition-colors hover:text-[var(--accent)]"
          >
            {product.name}
          </Link>
          <span className="flex items-center gap-1 text-[10px]">
            <span className="text-[#b29558]">★</span> 4.9
          </span>
        </div>
        <p className="mt-1 text-[11px] italic text-[var(--muted)]">{product.botanical}</p>
        <div className="mt-2.5 flex gap-2 text-[13px]">
          <span>{money(product.price)}</span>
          {product.oldPrice && (
            <span className="text-[var(--muted)] line-through">{money(product.oldPrice)}</span>
          )}
        </div>
        {unitsLeft(product) <= LOW_STOCK && (
          <p className="mt-1 text-[10px] font-medium text-[#b3503f]">
            {unitsLeft(product) ? `¡Quedan ${unitsLeft(product)}!` : "Sin stock"}
          </p>
        )}
        <p className="mt-1 text-[9px] text-[var(--muted)]">
          3 cuotas sin interés de {money(product.price / 3)}
        </p>
      </div>
    </article>
  );
}

// Avisa cada vez que cambian los parámetros de la URL
function UrlFilters({ onChange }: { onChange: (params: URLSearchParams) => void }) {
  const search = useSearchParams().toString();
  useEffect(() => {
    onChange(new URLSearchParams(search));
  }, [search]);
  return null;
}

export function Catalog({ products, home = false }: { products: Product[]; home?: boolean }) {
  const [category, setCategory] = useState("todas");
  const [query, setQuery] = useState("");
  const [easy, setEasy] = useState(false);
  const [pet, setPet] = useState(false);
  const [sort, setSort] = useState("featured");
  const [filters, setFilters] = useState(false);
  const [maxPrice, setMaxPrice] = useState(100000);
  function applyUrl(params: URLSearchParams) {
    setQuery(params.get("q") ?? "");
    setCategory(params.get("categoria") ?? "todas");
    setEasy(params.get("faciles") === "si");
    setPet(params.get("mascotas") === "si");
  }
  const filtered = products
    .filter(
      (product) =>
        (category === "todas" || product.category === category) &&
        normalize(`${product.name} ${product.botanical}`).includes(normalize(query)) &&
        (!easy || product.easy) &&
        (!pet || product.petFriendly) &&
        product.price <= maxPrice,
    )
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0));
  return (
    <div>
      {!home && (
        <Suspense fallback={null}>
          <UrlFilters onChange={applyUrl} />
        </Suspense>
      )}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
          {[
            ["todas", "Todas"],
            ["interior", "De interior"],
            ["exterior", "De exterior"],
            ["plantines", "Plantines"],
            ["semillas", "Semillas"],
            ["enredaderas", "Enredaderas"],
            ["macetas", "Macetas"],
            ["accesorios", "Accesorios"],
          ].map(([value, label]) => (
            <button
              key={value}
              onClick={() => setCategory(value)}
              className={`shrink-0 rounded-full border px-4 py-2 text-[11px] transition-colors ${category === value ? "border-[var(--forest)] bg-[var(--forest)] text-white" : "border-[var(--line)] hover:border-[var(--ink)]"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {!home && (
          <div className="flex gap-4 text-xs">
            <button className="flex items-center gap-2" onClick={() => setFilters(!filters)}>
              <Icon name="plus" width="15" />
              Filtros{(easy || pet || maxPrice < 100000) && " activos"}
            </button>
            <select
              aria-label="Ordenar productos"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="bg-transparent py-2"
            >
              <option value="featured">Destacadas</option>
              <option value="low">Menor precio</option>
              <option value="high">Mayor precio</option>
            </select>
          </div>
        )}
        {home && (
          <p className="hidden items-center gap-1.5 text-[10px] text-[var(--muted)] sm:flex">
            <Icon name="leaf" width="13" height="13" />
            Criadas con amor, elegidas para vos.
          </p>
        )}
      </div>
      {!home && (
        <div className="mb-7 flex items-center gap-3 border-b border-[var(--line)] pb-3">
          <Icon name="search" width="19" />
          <input
            aria-label="Buscar en el catálogo"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscá tu próxima planta..."
            className="flex-1 bg-transparent p-2 text-sm outline-none"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Borrar búsqueda">
              <Icon name="close" width="17" />
            </button>
          )}
          <span className="text-[11px] text-[var(--muted)]">{filtered.length} productos</span>
        </div>
      )}
      {filters && (
        <div className="mb-8 flex flex-wrap items-center gap-6 rounded-xl bg-[var(--soft)] p-5 text-xs">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={easy}
              onChange={(event) => setEasy(event.target.checked)}
            />
            Fáciles de cuidar
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={pet}
              onChange={(event) => setPet(event.target.checked)}
            />
            Aptas para mascotas
          </label>
          <label className="flex items-center gap-3">
            Hasta {money(maxPrice)}
            <input
              aria-label="Precio máximo"
              type="range"
              min="5000"
              max="100000"
              step="5000"
              value={maxPrice}
              onChange={(event) => setMaxPrice(Number(event.target.value))}
            />
          </label>
          <button
            className="underline underline-offset-4"
            onClick={() => {
              setEasy(false);
              setPet(false);
              setMaxPrice(100000);
              setQuery("");
              setCategory("todas");
            }}
          >
            Limpiar filtros
          </button>
        </div>
      )}
      {filtered.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4 md:gap-x-6">
          {(home ? filtered.slice(0, 4) : filtered).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[var(--line)] px-6 py-16 text-center">
          <Icon
            name="sprout"
            width="40"
            height="40"
            className="mx-auto mb-4 text-[var(--accent)]"
          />
          <h3 className="font-serif text-2xl">Todavía no hay brotes por acá.</h3>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Probá otra búsqueda o explorá nuestras plantas disponibles.
          </p>
          <button
            onClick={() => {
              setQuery("");
              setCategory("todas");
              setEasy(false);
              setPet(false);
              setMaxPrice(100000);
            }}
            className="mt-5 text-sm underline underline-offset-4"
          >
            Ver todas las plantas
          </button>
        </div>
      )}
    </div>
  );
}
