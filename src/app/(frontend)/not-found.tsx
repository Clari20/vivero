import Link from "next/link";
import { Icon } from "@/components/icons";

/**
 * Custom not-found page for the frontend.
 * This renders when `notFound()` is called from any page in the (frontend) route group.
 *
 * Customize this component to match your app's design and provide helpful navigation.
 */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[50vh] max-w-2xl flex-col items-center justify-center px-8 py-16 text-center">
      <Icon name="sprout" width="48" height="48" className="mb-7 text-[var(--accent)]" />
      <p className="mb-4 text-[10px] tracking-[2px] text-[var(--muted)]">
        404 · NOS SALIMOS DEL SENDERO
      </p>
      <h1 className="font-serif text-5xl">Por acá todavía no brotó nada.</h1>
      <p className="mt-5 text-sm leading-7 text-[var(--muted)]">
        Esta página no existe o cambió de lugar. Volvamos a donde crece lo bueno.
      </p>
      <Link
        className="mt-8 flex items-center gap-5 rounded-full bg-[var(--forest)] px-7 py-4 text-xs text-white"
        href="/tienda"
      >
        Volver a las plantas <Icon name="arrow" width="17" />
      </Link>
    </main>
  );
}
