"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "./icons";
import { useStore, money } from "./store";
import { PasswordInput } from "./password-input";
import { PayButton } from "./pay-button";
import { paymentLabel } from "@/lib/payment";
import { stageName, stages, type Stage } from "@/lib/order-stage";
import { PostalCodeForm, ShippingEstimator, useShippingQuote } from "./shipping";
import { FREE_FROM, STORE, carrierNames, deliveryNames, type Carrier } from "@/lib/shipping";

type Address = { id: string; label: string; street: string; city: string; postalCode: string };
type Customer = { name: string; email: string; addresses: Address[] };
type PastOrder = {
  id: string;
  createdAt: string;
  total: number;
  delivery: "home" | "pickup" | "point";
  carrier?: Carrier | null;
  address?: string | null;
  shippingCost?: number | null;
  stage: Stage;
  payment: string;
  status?: string | null;
  items: { name: string; quantity: number; unitPrice: number }[];
};
const field =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-4 py-3.5 text-sm outline-none focus:border-[var(--accent)]";
const primary =
  "flex w-full items-center justify-center gap-3 rounded-full bg-[var(--forest)] px-6 py-4 text-sm text-white transition-colors hover:bg-[#537052] disabled:opacity-50";
async function account(body: Record<string, unknown>) {
  const response = await fetch("/api/cuenta", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return response.json();
}
function formValues(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  return Object.fromEntries(new FormData(event.currentTarget));
}

export function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    const data = formValues(event);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok) setError(result.error ?? "No pudimos enviar tu mensaje.");
      else setSent(true);
    } catch {
      setError("No hay conexión. Intentá de nuevo en unos segundos.");
    } finally {
      setBusy(false);
    }
  }
  if (sent)
    return (
      <div className="flex min-h-[440px] flex-col items-center justify-center rounded-2xl bg-[var(--soft)] p-10 text-center">
        <span className="mb-5 rounded-full bg-[var(--paper)] p-5">
          <Icon name="check" width="35" height="35" />
        </span>
        <h2 className="font-serif text-4xl">Tu mensaje ya echó raíces.</h2>
        <p className="mt-4 max-w-sm text-sm leading-7 text-[var(--muted)]">
          Guardamos tu consulta. Gracias por acercarte a nuestro pequeño universo verde.
        </p>
        <p className="mt-4 text-xs text-[var(--muted)]">
          Esta es una web de portfolio: no se envían emails automáticos.
        </p>
        <button
          onClick={() => setSent(false)}
          className="mt-7 text-xs underline underline-offset-4"
        >
          Enviar otra consulta
        </button>
      </div>
    );
  return (
    <form
      onSubmit={submit}
      className="space-y-5 rounded-2xl border border-[var(--line)] p-7 sm:p-9"
    >
      <h2 className="mb-6 font-serif text-3xl">Contanos, te leemos.</h2>
      <label className="block text-xs">
        Tu nombre
        <input
          className={`${field} mt-2`}
          name="name"
          autoComplete="name"
          required
          minLength={2}
          maxLength={100}
          placeholder="¿Cómo te llamás?"
        />
      </label>
      <label className="block text-xs">
        Tu email
        <input
          className={`${field} mt-2`}
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder="vos@ejemplo.com"
        />
      </label>
      <label className="block text-xs">
        ¿En qué podemos ayudarte?
        <textarea
          className={`${field} mt-2 resize-y`}
          name="message"
          rows={4}
          required
          minLength={10}
          maxLength={3000}
          placeholder="Hablemos de plantas, cuidados o ese rincón que pide un poco de verde..."
        />
      </label>
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
      <button disabled={busy} className={primary}>
        {busy ? "Enviando..." : "Enviar mi mensaje"}
        <Icon name="arrow" width="18" />
      </button>
      <p className="text-center text-[10px] leading-5 text-[var(--muted)]">
        Tu consulta es privada. No publicamos ni compartimos tus datos.
      </p>
    </form>
  );
}

export function Account() {
  const [user, setUser] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [addressForm, setAddressForm] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [deleting, setDeleting] = useState("");
  const [orders, setOrders] = useState<PastOrder[]>([]);
  async function refresh() {
    const response = await fetch("/api/cuenta", { cache: "no-store" });
    if (!response.ok) throw new Error("No se pudo cargar tu cuenta.");
    const data = await response.json();
    setUser(data.user);
    setOrders(data.orders ?? []);
    setLoading(false);
  }
  useEffect(() => {
    refresh().catch(() => {
      setError("No pudimos cargar tu cuenta. Intentá de nuevo.");
      setLoading(false);
    });
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>, operation: string) {
    const data = formValues(event);
    setBusy(true);
    setError("");
    try {
      const result = await account({ ...data, operation });
      if (result.error) setError(result.error);
      else if (result.redirect) window.location.assign(result.redirect);
      else {
        await refresh();
        setAddressForm(false);
        setEditing(null);
      }
    } catch {
      setError("No hay conexión. Intentá de nuevo.");
    } finally {
      setBusy(false);
    }
  }
  async function removeAddress(id: string) {
    setBusy(true);
    setError("");
    try {
      const result = await account({ operation: "delete-address", id });
      if (result.error) setError(result.error);
      else {
        await refresh();
        setDeleting("");
        if (editing?.id === id) {
          setEditing(null);
          setAddressForm(false);
        }
      }
    } catch {
      setError("No pudimos borrar la dirección. Intentá de nuevo.");
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    setBusy(true);
    setError("");
    try {
      const result = await account({ operation: "logout" });
      if (result.error) setError(result.error);
      else {
        setUser(null);
        setOrders([]);
        setEditing(null);
        setAddressForm(false);
        setDeleting("");
      }
    } catch {
      setError("No pudimos cerrar la sesión. Intentá de nuevo.");
    } finally {
      setBusy(false);
    }
  }
  if (loading)
    return (
      <div className="flex min-h-[450px] items-center justify-center gap-3 text-sm text-[var(--muted)]">
        <Icon name="sprout" />
        Preparando tu rincón verde...
      </div>
    );
  if (!user)
    return (
      <div className="mx-auto grid max-w-[1120px] overflow-hidden rounded-3xl border border-[var(--line)] md:grid-cols-2">
        <div className="relative hidden min-h-[620px] md:block">
          <Image
            src="/images/invernadero.webp"
            alt="Un rincón verde espera por vos"
            fill
            sizes="50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[#17361a66]" />
          <div className="absolute bottom-12 left-10 right-10 text-[#f9f7eb]">
            <Icon name="sprout" width="40" height="40" />
            <h2 className="mt-5 font-serif text-5xl leading-tight">
              Las buenas cosas
              <br />
              <em className="font-normal">crecen juntas.</em>
            </h2>
            <p className="mt-5 text-xs leading-6 text-white/75">
              Tu cuenta, tus direcciones y tu próximo comienzo verde.
            </p>
          </div>
        </div>
        <div className="p-7 sm:p-12">
          <p className="mb-3 text-[9px] tracking-[2px] text-[var(--accent)]">BIENVENIDO A RAÍZ</p>
          <h1 className="font-serif text-4xl">
            {signup ? "Plantemos algo nuevo." : "Tu rincón verde."}
          </h1>
          <p className="mb-7 mt-3 text-xs leading-6 text-[var(--muted)]">
            {signup
              ? "Creá tu cuenta y empecemos a crecer juntos."
              : "Iniciá sesión para guardar tus direcciones y probar tu compra."}
          </p>
          <form
            method="post"
            onSubmit={(event) => submit(event, signup ? "signup" : "login")}
            className="space-y-5"
          >
            {signup && (
              <label className="block text-xs">
                Nombre
                <input
                  className={`${field} mt-2`}
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                />
              </label>
            )}
            <label className="block text-xs">
              Email
              <input
                className={`${field} mt-2`}
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>
            <label className="block text-xs">
              Contraseña
              <PasswordInput
                className={field}
                name="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete={signup ? "new-password" : "current-password"}
                placeholder="Al menos 8 caracteres"
              />
            </label>
            {!signup && (
              <Link
                href="/recuperar"
                className="block text-right text-xs underline underline-offset-4"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            )}
            {error && (
              <p role="alert" className="text-xs leading-6 text-red-500">
                {error}
              </p>
            )}
            <button className={primary} disabled={busy}>
              {busy ? "Un momento..." : signup ? "Crear mi cuenta" : "Entrar a mi cuenta"}
              <Icon name="arrow" width="17" />
            </button>
          </form>
          <p className="mt-6 text-center text-xs text-[var(--muted)]">
            {signup ? "¿Ya sos parte de Raíz?" : "¿Todavía no tenés cuenta?"}{" "}
            <button
              onClick={() => {
                setSignup(!signup);
                setError("");
              }}
              className="font-medium text-[var(--ink)] underline underline-offset-4"
            >
              {signup ? "Iniciá sesión" : "Creá tu cuenta"}
            </button>
          </p>
          <p className="mt-7 text-center text-[10px] leading-5 text-[var(--muted)]">
            Sitio de demostración. Usá una contraseña exclusiva para esta prueba y no ingreses datos
            sensibles.
          </p>
        </div>
      </div>
    );
  return (
    <div className="mx-auto max-w-[1000px]">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
        <div>
          <p className="mb-3 text-[10px] tracking-[2px] text-[var(--accent)]">TU RINCÓN VERDE</p>
          <h1 className="font-serif text-5xl">
            Hola, <em className="font-normal">{user.name}.</em>
          </h1>
          <p className="mt-3 text-sm text-[var(--muted)]">{user.email}</p>
        </div>
        <button
          onClick={logout}
          disabled={busy}
          className="rounded-full border border-[var(--line)] px-5 py-3 text-xs"
        >
          Cerrar sesión
        </button>
      </div>
      <div className="rounded-2xl bg-[var(--soft)] p-7">
        <div className="mb-7 flex items-center justify-between gap-4">
          <h2 className="flex items-center gap-2 font-serif text-3xl">
            <Icon name="pin" />
            Mis direcciones
          </h2>
          {(user.addresses.length < 5 || addressForm) && (
            <button
              onClick={() => {
                setEditing(null);
                setAddressForm(!addressForm);
              }}
              className="flex items-center gap-1 text-xs"
            >
              <Icon name={addressForm ? "close" : "plus"} width="15" />
              {addressForm ? "Cancelar" : "Agregar dirección"}
            </button>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {user.addresses.map((address) => (
            <div key={address.id} className="rounded-xl bg-[var(--paper)] p-5">
              <p className="mb-3 text-sm font-medium">{address.label}</p>
              <p className="text-xs leading-6 text-[var(--muted)]">
                {address.street}
                <br />
                {address.city} · CP {address.postalCode}
              </p>
              <div className="mt-4 flex gap-4 text-xs underline underline-offset-4">
                {deleting === address.id ? (
                  <>
                    <button disabled={busy} onClick={() => removeAddress(address.id)}>
                      Sí, borrar
                    </button>
                    <button onClick={() => setDeleting("")}>Cancelar</button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setEditing(address);
                        setAddressForm(true);
                      }}
                    >
                      Editar
                    </button>
                    <button onClick={() => setDeleting(address.id)}>Borrar</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
        {!user.addresses.length && !addressForm && (
          <p className="text-sm leading-7 text-[var(--muted)]">
            Todavía no guardaste ninguna dirección. Agregá una para tu próxima compra.
          </p>
        )}
        {addressForm && (
          <form
            key={editing?.id ?? "new"}
            onSubmit={(event) => submit(event, "address")}
            className="mt-5 grid gap-4 sm:grid-cols-2"
          >
            {editing && <input type="hidden" name="id" value={editing.id} />}
            {[
              ["label", "Nombre (ej. Casa)"],
              ["street", "Calle, número y departamento"],
              ["city", "Localidad y provincia"],
              ["postalCode", "Código postal"],
            ].map(([name, label]) => (
              <label key={name} className="text-xs">
                {label}
                <input
                  name={name}
                  defaultValue={editing?.[name as keyof Address] ?? ""}
                  required
                  minLength={2}
                  maxLength={name === "postalCode" ? 12 : 100}
                  className={`${field} mt-2`}
                />
              </label>
            ))}
            <button className={`${primary} sm:col-span-2`} disabled={busy}>
              {busy ? "Guardando..." : editing ? "Guardar cambios" : "Guardar dirección"}
            </button>
          </form>
        )}
      </div>
      <section className="mt-7 rounded-2xl border border-[var(--line)] p-7">
        <h2 className="mb-6 flex items-center gap-2 font-serif text-3xl">
          <Icon name="bag" />
          Mis pedidos
        </h2>
        {!orders.length && (
          <p className="text-sm text-[var(--muted)]">Todavía no hiciste pedidos de prueba.</p>
        )}
        <div className="space-y-4">
          {orders.map((past) => (
            <details key={past.id} className="rounded-xl bg-[var(--soft)] p-5">
              <summary className="cursor-pointer text-sm">
                #{past.id.slice(0, 8)} · {new Date(past.createdAt).toLocaleDateString("es-AR")} ·{" "}
                {money(past.total)} · <strong>{stageName(past.stage, past.delivery)}</strong>
                {past.payment === "mercadopago" && past.status !== "paid" && (
                  <span className="text-[var(--accent)]">
                    {" "}
                    · Pago {past.status === "rejected" ? "rechazado" : "pendiente"}
                  </span>
                )}
              </summary>
              {past.payment === "mercadopago" && past.status !== "paid" && (
                <div className="mt-4">
                  <PayButton orderId={past.id} />
                </div>
              )}
              <ol aria-label="Seguimiento del pedido" className="mt-4 grid grid-cols-3 gap-2">
                {stages.map((value, i) => {
                  const reached = i <= stages.indexOf(past.stage);
                  return (
                    <li
                      key={value}
                      aria-current={value === past.stage ? "step" : undefined}
                      className={`border-t-4 pt-2 text-[11px] ${reached ? "border-[var(--forest)]" : "border-[var(--line)] text-[var(--muted)]"}`}
                    >
                      {reached ? "✓ " : ""}
                      {stageName(value, past.delivery)}
                    </li>
                  );
                })}
              </ol>
              <ul className="mt-4 space-y-2 text-xs text-[var(--muted)]">
                {past.items.map((item, i) => (
                  <li key={i} className="flex justify-between gap-4">
                    <span>
                      {item.quantity} × {item.name}
                    </span>
                    <span>{money(item.quantity * item.unitPrice)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-[var(--muted)]">
                {deliveryNames[past.delivery]}
                {past.delivery !== "pickup" && past.carrier && ` · ${carrierNames[past.carrier]}`}
                {past.shippingCost != null &&
                  ` · Envío: ${past.shippingCost ? money(past.shippingCost) : "gratis"}`}
                {past.address && ` · ${past.address}`} · {paymentLabel(past)} · Pedido de
                demostración
              </p>
            </details>
          ))}
        </div>
      </section>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-500">
          {error}
        </p>
      )}
      <Link
        href="/tienda"
        className="mt-9 inline-flex items-center gap-3 text-sm underline underline-offset-4"
      >
        Descubrí tu próxima planta
        <Icon name="arrow" width="18" />
      </Link>
    </div>
  );
}

const choice = (selected: boolean) =>
  `flex cursor-pointer gap-4 rounded-xl border p-5 ${selected ? "border-[var(--accent)] bg-[var(--soft)]" : "border-[var(--line)]"}`;

export function Checkout() {
  const { cart, change, clear } = useStore();
  const [step, setStep] = useState(1);
  const [user, setUser] = useState<Customer | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [delivery, setDelivery] = useState<"" | "home" | "pickup" | "point">("");
  const [carrier, setCarrier] = useState<Carrier>("correo");
  const [point, setPoint] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("transfer");
  const [mpEnabled, setMpEnabled] = useState(false);
  const [payError, setPayError] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState("");
  useEffect(() => {
    fetch("/api/pago", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        setMpEnabled(Boolean(data.mercadopago));
        if (data.mercadopago) setPayment("mercadopago");
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    fetch("/api/cuenta", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        setUser(data.user);
        const first = data.user?.addresses?.[0];
        if (first) setAddress(`${first.street}, ${first.city} (${first.postalCode})`);
        try {
          if (first && !localStorage.getItem("raiz-cp"))
            localStorage.setItem("raiz-cp", first.postalCode);
        } catch {}
      })
      .catch(() => setError("No pudimos consultar tu sesión. Volvé a intentarlo desde Mi cuenta."))
      .finally(() => setAuthLoading(false));
  }, []);
  const subtotal = cart.reduce((total, item) => total + item.quantity * item.price, 0);
  const shippingState = useShippingQuote(
    cart.map((item) => ({ product: item.id, quantity: item.quantity })),
  );
  const { quote, postalCode } = shippingState;
  const selectedPoint = quote?.points.find((option) => option.id === point);
  // null = todavía falta elegir
  const shipping =
    delivery === "pickup"
      ? 0
      : delivery === "home"
        ? (quote?.home.find((option) => option.carrier === carrier)?.cost ?? null)
        : delivery === "point"
          ? (selectedPoint?.cost ?? null)
          : null;
  function deliveryProblem() {
    if (!delivery) return "Elegí cómo querés recibir tu compra.";
    if (delivery === "pickup") return "";
    if (!quote) return "Ingresá tu código postal y tocá Calcular.";
    if (delivery === "point" && !selectedPoint) return "Elegí un punto de retiro.";
    if (delivery === "home" && address.trim().length < 8) return "Ingresá una dirección completa.";
    return "";
  }
  async function placeOrder() {
    setError("");
    const problem = deliveryProblem();
    if (problem) {
      setError(problem);
      setStep(2);
      return;
    }
    setBusy(true);
    try {
      const result = await account({
        operation: "order",
        items: cart.map((item) => ({ product: item.id, quantity: item.quantity })),
        delivery,
        address,
        carrier: selectedPoint && delivery === "point" ? selectedPoint.carrier : carrier,
        postalCode,
        pickupPoint: point,
        payment,
      });
      if (result.redirect) {
        clear();
        window.location.assign(result.redirect);
        return;
      }
      if (result.error && result.orderId) {
        // El pedido quedó guardado, pero no se pudo abrir Mercado Pago
        setPayError(result.error);
        setOrder(String(result.orderId));
        clear();
      } else if (result.error) setError(result.error);
      else {
        setOrder(String(result.orderId));
        clear();
      }
    } catch {
      setError("No pudimos guardar la demostración. Intentá nuevamente.");
    } finally {
      setBusy(false);
    }
  }
  if (order)
    return (
      <div className="mx-auto flex min-h-[500px] max-w-xl flex-col items-center justify-center text-center">
        <span className="mb-6 rounded-full bg-[var(--soft)] p-6">
          <Icon name="sprout" width="45" height="45" />
        </span>
        <p className="text-[10px] tracking-[2px] text-[var(--accent)]">UN NUEVO COMIENZO</p>
        <h1 className="mt-4 font-serif text-5xl">¡Tu elección es puro verde!</h1>
        <p className="mt-6 text-sm leading-7 text-[var(--muted)]">
          Guardamos tu pedido de demostración{" "}
          <strong className="text-[var(--ink)]">#{order.slice(0, 8)}</strong>.{" "}
          {payError || "No realizamos ningún cobro ni se programó un envío real."}
        </p>
        {payError && (
          <Link href="/cuenta" className="mt-4 text-xs underline underline-offset-4">
            Ir a Mis pedidos
          </Link>
        )}
        <Link
          href="/tienda"
          className="mt-8 flex items-center gap-3 rounded-full bg-[var(--forest)] px-7 py-4 text-xs text-white"
        >
          Seguir explorando
          <Icon name="arrow" width="18" />
        </Link>
      </div>
    );
  if (!cart.length)
    return (
      <div className="flex min-h-[500px] flex-col items-center justify-center text-center">
        <Icon name="bag" width="48" height="48" strokeWidth="1" />
        <h1 className="mt-6 font-serif text-5xl">Todavía hay lugar para verde.</h1>
        <p className="mt-4 text-sm text-[var(--muted)]">
          Tu carrito está esperando a tu próxima compañera.
        </p>
        <Link
          href="/tienda"
          className="mt-8 flex items-center gap-5 rounded-full bg-[var(--forest)] px-7 py-4 text-xs text-white"
        >
          Encontrar mi planta
          <Icon name="arrow" width="18" />
        </Link>
      </div>
    );
  return (
    <div className="mx-auto max-w-[1180px]">
      <div className="mb-10">
        <p className="mb-3 text-[10px] tracking-[2px] text-[var(--accent)]">
          UN POQUITO MÁS CERCA DE CASA
        </p>
        <h1 className="font-serif text-5xl">
          Tu selección <em className="font-normal">verde.</em>
        </h1>
        <div className="mt-7 flex gap-7 text-xs">
          {["Carrito", "Envío", "Pago"].map((label, i) => (
            <button
              onClick={() => {
                if (i < step) setStep(i + 1);
              }}
              key={label}
              className={`flex items-center gap-2 ${step === i + 1 ? "" : "text-[var(--muted)]"}`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full border ${step === i + 1 ? "border-[var(--forest)] bg-[var(--forest)] text-white" : "border-[var(--line)]"}`}
              >
                {i + 1}
              </span>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div>
          {step === 1 && (
            <div className="space-y-5">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-5 border-b border-[var(--line)] pb-5">
                  <Link
                    href={`/plantas/${item.slug}`}
                    className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-[var(--soft)]"
                  >
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="100px"
                        className="object-cover"
                      />
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col justify-center">
                    <Link href={`/plantas/${item.slug}`} className="font-serif text-2xl">
                      {item.name}
                    </Link>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {money(item.price)} por unidad
                    </p>
                    <div className="mt-3 flex items-center gap-4">
                      <div className="flex items-center rounded-full border border-[var(--line)]">
                        <button
                          onClick={() => change(item.id, -1)}
                          className="p-2.5"
                          aria-label={`Reducir cantidad de ${item.name}`}
                        >
                          <Icon name="minus" width="12" height="12" />
                        </button>
                        <span className="w-5 text-center text-xs">{item.quantity}</span>
                        <button
                          disabled={item.quantity >= (item.max ?? 20)}
                          onClick={() => change(item.id, 1)}
                          className="p-2.5"
                          aria-label={`Aumentar cantidad de ${item.name}`}
                        >
                          <Icon name="plus" width="12" height="12" />
                        </button>
                      </div>
                      <button
                        onClick={() => change(item.id, -item.quantity)}
                        className="text-[10px] text-[var(--muted)] underline"
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                  <p className="pt-4 text-sm">{money(item.quantity * item.price)}</p>
                </div>
              ))}
              <Link
                href="/tienda"
                className="inline-block pt-3 text-xs underline underline-offset-4"
              >
                Seguir mirando plantas
              </Link>
              <ShippingEstimator
                items={cart.map((item) => ({ product: item.id, quantity: item.quantity }))}
              />
            </div>
          )}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="font-serif text-3xl">¿Dónde van a crecer?</h2>
              {(
                [
                  ["pickup", `${STORE.address} · ${STORE.hours} · Sin costo`],
                  ["home", "Por Correo Argentino o Andreani, a todo el país"],
                  ["point", "Retirás cerca tuyo, según tu provincia"],
                ] as const
              ).map(([value, subtitle]) => (
                <label key={value} className={choice(delivery === value)}>
                  <input
                    type="radio"
                    checked={delivery === value}
                    onChange={() => {
                      setDelivery(value);
                      setError("");
                    }}
                    name="delivery"
                  />
                  <div>
                    <p className="text-sm">{deliveryNames[value]}</p>
                    <p className="mt-2 text-xs text-[var(--muted)]">{subtitle}</p>
                  </div>
                </label>
              ))}
              {(delivery === "home" || delivery === "point") && (
                <div>
                  <p className="mb-3 text-xs">Tu código postal</p>
                  <PostalCodeForm state={shippingState} />
                  {quote && (
                    <p className="mt-3 text-xs text-[var(--muted)]">
                      Provincia: {quote.province} · Valores aproximados de demostración
                    </p>
                  )}
                </div>
              )}
              {delivery === "home" &&
                quote?.home.map((option) => (
                  <label key={option.carrier} className={choice(carrier === option.carrier)}>
                    <input
                      type="radio"
                      name="carrier"
                      checked={carrier === option.carrier}
                      onChange={() => setCarrier(option.carrier)}
                    />
                    <div className="flex-1">
                      <p className="text-sm">{carrierNames[option.carrier]}</p>
                      <p className="mt-2 text-xs text-[var(--muted)]">{option.days} días hábiles</p>
                    </div>
                    <span className="text-sm">{option.cost ? money(option.cost) : "Gratis"}</span>
                  </label>
                ))}
              {delivery === "point" &&
                quote?.points.map((option) => (
                  <label key={option.id} className={choice(point === option.id)}>
                    <input
                      type="radio"
                      name="point"
                      checked={point === option.id}
                      onChange={() => {
                        setPoint(option.id);
                        setError("");
                      }}
                    />
                    <div className="flex-1">
                      <p className="text-sm">{option.name}</p>
                      <p className="mt-2 text-xs text-[var(--muted)]">
                        {option.address} · {option.days} días hábiles
                      </p>
                    </div>
                    <span className="text-sm">{option.cost ? money(option.cost) : "Gratis"}</span>
                  </label>
                ))}
              {delivery === "home" && (
                <div>
                  {!!user?.addresses.length && (
                    <label className="mb-4 block text-xs">
                      Tus direcciones guardadas
                      <select
                        className={`${field} mt-2`}
                        onChange={(event) => setAddress(event.target.value)}
                        value={
                          user.addresses.some(
                            (a) => `${a.street}, ${a.city} (${a.postalCode})` === address,
                          )
                            ? address
                            : ""
                        }
                      >
                        <option value="">Otra dirección</option>
                        {user.addresses.map((a, i) => (
                          <option key={i} value={`${a.street}, ${a.city} (${a.postalCode})`}>
                            {a.label}: {a.street}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label className="block text-xs">
                    Dirección completa (calle, número, localidad y código postal)
                    <input
                      className={`${field} mt-2`}
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                      maxLength={350}
                      placeholder="Ej.: Calle 123, Godoy Cruz, Mendoza, CP 5501"
                    />
                  </label>
                </div>
              )}
            </div>
          )}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="font-serif text-3xl">Todo listo para echar raíces.</h2>
              <div className="rounded-xl bg-[var(--soft)] p-5 text-xs leading-6">
                <p className="font-medium">Modo demostración</p>
                <p className="mt-2 text-[var(--muted)]">
                  {payment === "mercadopago"
                    ? "Te llevamos a Mercado Pago en modo de prueba: pagás con una cuenta de prueba y tarjetas de prueba. No uses tus datos reales."
                    : "No se procesarán pagos. No ingreses datos bancarios ni de tarjetas. Tu selección se guardará como un pedido de prueba."}
                </p>
              </div>
              <h3 className="text-sm">Elegí cómo pagarías</h3>
              {[
                ...(mpEnabled
                  ? [
                      [
                        "mercadopago",
                        "Mercado Pago",
                        "Tarjetas, dinero en cuenta y más. Pagás en el sitio de Mercado Pago.",
                      ],
                    ]
                  : []),
                ["transfer", "Transferencia bancaria", "Simulada: no se cobra."],
                ["card", "Tarjeta de crédito o débito", "Simulada: no se cobra."],
              ].map(([value, title, subtitle]) => (
                <label
                  key={value}
                  className={`flex cursor-pointer gap-4 rounded-xl border p-5 ${payment === value ? "border-[var(--accent)] bg-[var(--soft)]" : "border-[var(--line)]"}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={payment === value}
                    onChange={() => setPayment(value)}
                  />
                  <div>
                    <p className="text-sm">{title}</p>
                    <p className="mt-2 text-xs text-[var(--muted)]">{subtitle}</p>
                  </div>
                </label>
              ))}
              {authLoading ? (
                <p className="text-xs">Consultando tu cuenta...</p>
              ) : (
                !user && (
                  <div className="rounded-xl border border-[var(--line)] p-5 text-xs leading-6">
                    Para guardar tu pedido de prueba,{" "}
                    <Link href="/cuenta" className="underline underline-offset-4">
                      iniciá sesión o creá una cuenta
                    </Link>
                    . Tu carrito te espera acá.
                  </div>
                )
              )}
            </div>
          )}
          {error && (
            <p role="alert" className="mt-5 text-sm text-red-500">
              {error}
            </p>
          )}
        </div>
        <aside className="h-fit rounded-2xl bg-[var(--soft)] p-7">
          <h2 className="mb-6 font-serif text-3xl">Lo que está por crecer</h2>
          <div className="space-y-4 text-xs">
            <div className="flex justify-between">
              <span>Subtotal ({cart.reduce((n, i) => n + i.quantity, 0)} productos)</span>
              <span>{money(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>{delivery ? deliveryNames[delivery] : "Envío"}</span>
              <span>
                {shipping === null ? "A calcular" : shipping ? money(shipping) : "Gratis"}
              </span>
            </div>
            <div className="flex justify-between border-t border-[var(--line)] pt-5 text-base">
              <span>{shipping === null ? "Total sin envío" : "Total estimado"}</span>
              <span>{money(subtotal + (shipping ?? 0))}</span>
            </div>
          </div>
          <p className="my-5 flex gap-2 text-[10px] leading-5 text-[var(--muted)]">
            <Icon name="truck" width="18" className="shrink-0" />
            Envío gratis en CABA y GBA desde {money(FREE_FROM)}.
          </p>
          <button
            disabled={busy || (step === 3 && (!user || authLoading))}
            onClick={() => {
              const problem = step === 2 ? deliveryProblem() : "";
              if (problem) {
                setError(problem);
                return;
              }
              setError("");
              if (step < 3) setStep(step + 1);
              else placeOrder();
            }}
            className={`${primary} mt-7`}
          >
            {busy
              ? "Guardando..."
              : step === 1
                ? "Continuar con el envío"
                : step === 2
                  ? "Elegir forma de pago"
                  : payment === "mercadopago"
                    ? "Pagar con Mercado Pago"
                    : "Confirmar pedido de prueba"}
            <Icon name="arrow" width="17" />
          </button>
          <p className="mt-4 text-center text-[9px] leading-5 text-[var(--muted)]">
            Los importes se verifican en el servidor.
            <br />
            {payment === "mercadopago"
              ? "Pago de prueba, sin envíos reales."
              : "Sin cobros ni envíos reales."}
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-[10px] text-[var(--muted)]">
            <Icon name="shield" width="15" />
            Tu próximo paso, con tranquilidad.
          </div>
        </aside>
      </div>
    </div>
  );
}
