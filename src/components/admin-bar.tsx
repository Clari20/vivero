"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const post = (url: string, body?: unknown) =>
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });

// Solo la ve quien inició sesión como administrador
export function AdminBar() {
  const pathname = usePathname();
  const [admin, setAdmin] = useState<string | null>(null);
  useEffect(() => {
    fetch("/api/panel", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => setAdmin(data.admin))
      .catch(() => setAdmin(null));
  }, [pathname]);
  if (!admin) return null;
  return (
    <nav
      aria-label="Administración"
      className="sticky bottom-0 z-[70] flex flex-wrap items-center justify-center gap-x-6 gap-y-2 bg-[#17251d] px-4 py-3 text-xs text-white shadow-lg"
    >
      <span className="opacity-70">Estás como administradora</span>
      <Link href="/panel" prefetch={false} className="underline underline-offset-4">
        Panel
      </Link>
      <a href="/admin/collections/products" className="underline underline-offset-4">
        Editar productos
      </a>
      <button
        className="underline underline-offset-4"
        onClick={async () => {
          await post("/api/admins/logout");
          await post("/api/cuenta", { operation: "logout" });
          window.location.assign("/");
        }}
      >
        Cerrar sesión
      </button>
    </nav>
  );
}
