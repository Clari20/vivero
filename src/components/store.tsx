"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";

export type CartItem = {
  id: string | number;
  name: string;
  price: number;
  image: string;
  slug: string;
  quantity: number;
  max?: number;
};
type Store = {
  cart: CartItem[];
  add: (item: Omit<CartItem, "quantity">) => void;
  change: (id: string | number, delta: number) => void;
  clear: () => void;
  notify: (message: string) => void;
  favorites: string[];
  favoritesReady: boolean;
  toggleFavorite: (id: string) => void;
};
const StoreContext = createContext<Store | null>(null);
export const useStore = () => useContext(StoreContext)!;
export const money = (value: number) =>
  "$" + new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(value);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoritesReady, setFavoritesReady] = useState(false);
  useEffect(() => {
    try {
      const value = JSON.parse(localStorage.getItem("raiz-favorites") ?? "[]");
      if (Array.isArray(value)) setFavorites(value.filter((id) => typeof id === "string"));
    } catch {}
    setFavoritesReady(true);
  }, []);
  useEffect(() => {
    if (favoritesReady) localStorage.setItem("raiz-favorites", JSON.stringify(favorites));
  }, [favorites, favoritesReady]);
  useEffect(() => {
    try {
      const value = JSON.parse(localStorage.getItem("raiz-cart") ?? "[]");
      if (Array.isArray(value))
        setCart(
          value.filter(
            (item) =>
              item &&
              (typeof item.id === "string" || typeof item.id === "number") &&
              typeof item.name === "string" &&
              typeof item.price === "number" &&
              item.quantity > 0 &&
              item.quantity <= 20,
          ),
        );
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem("raiz-cart", JSON.stringify(cart));
  }, [cart, ready]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  const add = (item: Omit<CartItem, "quantity">) => {
    const max = item.max ?? 20;
    if ((cart.find((value) => value.id === item.id)?.quantity ?? 0) >= max)
      return setToast(`Ya tenés en el carrito todas las unidades disponibles de ${item.name}`);
    setCart((old) =>
      old.some((value) => value.id === item.id)
        ? old.map((value) =>
            value.id === item.id
              ? { ...value, max, quantity: Math.min(max, value.quantity + 1) }
              : value,
          )
        : [...old, { ...item, quantity: 1 }],
    );
    setToast(`${item.name} se sumó a tu carrito`);
  };
  return (
    <StoreContext.Provider
      value={{
        cart,
        add,
        change: (id, delta) =>
          setCart((old) =>
            old
              .map((item) =>
                item.id === id
                  ? { ...item, quantity: Math.min(item.max ?? 20, item.quantity + delta) }
                  : item,
              )
              .filter((item) => item.quantity > 0),
          ),
        clear: () => setCart([]),
        notify: setToast,
        favorites,
        favoritesReady,
        toggleFavorite: (id) =>
          setFavorites((old) =>
            old.includes(id) ? old.filter((value) => value !== id) : [...old, id],
          ),
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className="fixed bottom-7 left-1/2 z-[80] flex max-w-[90vw] -translate-x-1/2 items-center gap-3 rounded-full bg-[var(--forest)] px-6 py-4 text-sm text-white shadow-xl"
        >
          <Icon name="check" className="shrink-0" />
          {toast}
          <Link className="shrink-0 underline underline-offset-4" href="/carrito">
            Ver carrito
          </Link>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Raíz, inicio"
      className={`inline-flex shrink-0 items-center gap-2.5 ${inverse ? "text-[#f4f2e9]" : "text-[var(--ink)]"}`}
    >
      <Icon name="sprout" className="h-9 w-9" strokeWidth="1.3" />
      <span className="font-serif text-[42px] leading-none tracking-[-3px]">
        raíz<span className="ml-0.5 text-lg">®</span>
      </span>
      <span
        className={`ml-3 border-l pl-4 text-[9px] leading-[1.6] tracking-[2px] max-sm:hidden ${inverse ? "border-white/30" : "border-[var(--line)]"}`}
      >
        VIVERO &<br />
        BOTÁNICA
      </span>
    </Link>
  );
}

export function Header() {
  const { cart } = useStore();
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  useEffect(() => {
    const value = localStorage.getItem("raiz-theme") === "dark";
    setDark(value);
    document.documentElement.classList.toggle("dark", value);
  }, []);
  useEffect(() => {
    setMenu(false);
    setSearch(false);
  }, [pathname]);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearch(false);
        setMenu(false);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  function theme() {
    setDark(!dark);
    document.documentElement.classList.toggle("dark", !dark);
    localStorage.setItem("raiz-theme", dark ? "light" : "dark");
  }
  return (
    <>
      <div className="flex h-8 items-center justify-center gap-2 bg-[var(--forest)] px-4 text-center text-[10px] tracking-[.6px] text-[#f6f5e9] sm:text-[11px]">
        <Icon name="truck" width="15" height="15" />
        Un poquito de naturaleza, hasta tu puerta.{" "}
        <span className="hidden sm:inline">Enviamos a todo el país</span>
        <span className="ml-2 opacity-40">|</span>
        <Link href="/contacto#envios" className="ml-2 underline underline-offset-3">
          Conocé más
        </Link>
      </div>
      <header className="relative z-30 bg-[var(--paper)]">
        <div className="mx-auto flex h-[94px] max-w-[1360px] items-center justify-between gap-5 px-6 lg:px-12">
          <Logo />
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-8 text-[13px] lg:flex"
          >
            {[
              ["/", "Inicio"],
              ["/tienda", "Plantas y más"],
              ["/test", "Test verde"],
              ["/nosotros", "Nuestra raíz"],
              ["/contacto", "Contacto"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 py-2 transition-colors hover:text-[var(--accent)] ${pathname === href ? "text-[var(--accent)]" : ""}`}
              >
                {label}
                {href === "/tienda" && <Icon name="chevron" width="12" height="12" />}
                {pathname === href && <span className="h-1 w-1 rounded-full bg-current" />}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3 sm:gap-6">
            <button
              onClick={() => setSearch(!search)}
              aria-label="Buscar plantas"
              className="transition-transform hover:scale-110"
            >
              <Icon name="search" width="20" />
            </button>
            <button
              onClick={theme}
              aria-label={dark ? "Activar modo día" : "Activar modo noche"}
              className="hidden items-center gap-1 rounded-full border border-[var(--line)] p-1 sm:flex"
            >
              <span
                className={`rounded-full p-1 ${!dark ? "bg-[var(--ink)] text-[var(--paper)]" : ""}`}
              >
                <Icon name="sun" width="13" height="13" />
              </span>
              <span
                className={`rounded-full p-1 ${dark ? "bg-[var(--ink)] text-[var(--paper)]" : ""}`}
              >
                <Icon name="moon" width="13" height="13" />
              </span>
            </button>
            <Link
              href="/favoritos"
              aria-label="Mis favoritos"
              className="transition-transform hover:scale-110"
            >
              <Icon name="heart" width="20" />
            </Link>
            <Link
              href="/cuenta"
              aria-label="Mi cuenta"
              className="transition-transform hover:scale-110"
            >
              <Icon name="user" width="20" />
            </Link>
            <Link
              href="/carrito"
              aria-label={`Carrito, ${cart.reduce((n, item) => n + item.quantity, 0)} productos`}
              className="relative flex items-center gap-2"
            >
              <Icon name="bag" width="20" />
              <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[var(--ink)] text-[9px] text-[var(--paper)]">
                {cart.reduce((n, item) => n + item.quantity, 0)}
              </span>
            </Link>
            <button className="lg:hidden" aria-label="Abrir menú" onClick={() => setMenu(!menu)}>
              <Icon name={menu ? "close" : "menu"} />
            </button>
          </div>
        </div>
        {menu && (
          <nav className="absolute inset-x-0 top-full flex flex-col gap-5 border-t border-[var(--line)] bg-[var(--paper)] p-6 shadow-lg lg:hidden">
            {[
              ["/", "Inicio"],
              ["/tienda", "Plantas y más"],
              ["/test", "Test verde"],
              ["/nosotros", "Nuestra raíz"],
              ["/contacto", "Contacto"],
            ].map(([href, label]) => (
              <Link href={href} key={href}>
                {label}
              </Link>
            ))}
            <button onClick={theme} className="flex items-center gap-2 text-left">
              <Icon name={dark ? "sun" : "moon"} />
              Cambiar a modo {dark ? "día" : "noche"}
            </button>
          </nav>
        )}
        {search && (
          <div className="absolute inset-x-0 top-full border-y border-[var(--line)] bg-[var(--paper)] px-6 py-8 shadow-lg">
            <form action="/tienda" className="mx-auto flex max-w-3xl items-center gap-4">
              <Icon name="search" />
              <input
                autoFocus
                name="q"
                aria-label="Qué planta estás buscando"
                placeholder="¿Qué planta está buscando su lugar en tu casa?"
                className="min-w-0 flex-1 bg-transparent py-3 text-base outline-none"
              />
              <button
                className="rounded-full bg-[var(--forest)] p-3 text-white"
                aria-label="Buscar"
              >
                <Icon name="arrow" />
              </button>
              <button type="button" onClick={() => setSearch(false)} aria-label="Cerrar búsqueda">
                <Icon name="close" />
              </button>
            </form>
            <p className="mx-auto mt-3 max-w-3xl text-xs text-[var(--muted)]">
              Un buen comienzo: monstera, sansevieria o plantas fáciles de cuidar.
            </p>
          </div>
        )}
      </header>
    </>
  );
}

export function Footer() {
  return (
    <footer className="bg-[#203e30] text-[#f5f1e8]">
      <div className="mx-auto max-w-[1360px] px-6 pb-6 pt-16 lg:px-12">
        <div className="grid gap-10 border-b border-white/15 pb-12 md:grid-cols-[1.7fr_1fr_1fr_1.2fr]">
          <div>
            <Logo inverse />
            <p className="mt-5 max-w-60 text-sm leading-7 text-white/65">
              Conectamos personas con plantas.
              <br />Y hogares con un poco más de vida.
            </p>
            <div className="mt-5 flex gap-3">
              <Link
                href="/contacto"
                aria-label="Contactar a Raíz"
                className="rounded-full border border-white/20 p-2"
              >
                <Icon name="instagram" width="18" height="18" />
              </Link>
              <Link
                href="/contacto"
                aria-label="Escribinos"
                className="rounded-full border border-white/20 p-2"
              >
                <Icon name="mail" width="18" height="18" />
              </Link>
            </div>
          </div>
          <div>
            <p className="mb-5 text-xs font-medium">Explorá Raíz</p>
            <div className="flex flex-col gap-3 text-xs text-white/65">
              <Link href="/tienda">Todas las plantas</Link>
              <Link href="/tienda?categoria=interior">Plantas de interior</Link>
              <Link href="/tienda?faciles=si">Para principiantes</Link>
              <Link href="/test">¿Qué planta va con vos?</Link>
              <Link href="/favoritos">Mis favoritos</Link>
              <Link href="/panel" prefetch={false}>
                Administración
              </Link>
              <Link href="/nosotros">Nuestra historia</Link>
            </div>
          </div>
          <div>
            <p className="mb-5 text-xs font-medium">Estamos para vos</p>
            <div className="flex flex-col gap-3 text-xs text-white/65">
              <Link href="/contacto">Contacto</Link>
              <Link href="/contacto#envios">Envíos y retiros</Link>
              <Link href="/contacto#pagos">Medios de pago</Link>
              <Link href="/cuenta">Mi cuenta y direcciones</Link>
            </div>
          </div>
          <div>
            <p className="mb-5 text-xs font-medium">Un proyecto con raíces</p>
            <p className="text-xs leading-6 text-white/65">
              Vivero digital de demostración.
              <br />
              Hecho con amor por lo que crece.
              <br />
              Buenos Aires, Argentina.
            </p>
            <div className="mt-5 flex items-center gap-3 text-xs text-white/65">
              <Icon name="card" width="25" />
              <span>Tarjetas · Transferencias</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-4 pt-6 text-[10px] tracking-wide text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} Raíz. Cultivamos bienestar.</p>
          <p>Sitio de portfolio · Las compras son de demostración, sin cobros reales.</p>
          <span className="flex items-center gap-1.5">
            <Icon name="leaf" width="12" height="12" />
            Más verde, por favor.
          </span>
        </div>
      </div>
    </footer>
  );
}
