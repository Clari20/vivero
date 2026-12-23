"use client";
import { useEffect, useState, type FormEvent } from "react";
import { money } from "./store";
import { STORE, carrierNames, type Quote } from "@/lib/shipping";

type Item = { product: string | number; quantity: number };
const price = (value: number) => (value ? money(value) : "Gratis");

// Recuerda el código postal entre el producto, el carrito y la compra
export function useShippingQuote(items: Item[]) {
  const [postalCode, setPostalCode] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const key = JSON.stringify(items.map(({ product, quantity }) => ({ product, quantity })));
  useEffect(() => {
    try {
      setPostalCode(localStorage.getItem("raiz-cp") ?? "");
    } catch {}
  }, []);
  useEffect(() => {
    let saved = "";
    try {
      saved = localStorage.getItem("raiz-cp") ?? "";
    } catch {}
    if (saved && key !== "[]") calculate(saved);
  }, [key]);
  async function calculate(code: string) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/envio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postalCode: code, items: JSON.parse(key) }),
      });
      const result = await response.json();
      setQuote(result.quote ?? null);
      if (result.error) setError(result.error);
      else
        try {
          localStorage.setItem("raiz-cp", code);
        } catch {}
    } catch {
      setQuote(null);
      setError("No hay conexión. Intentá de nuevo.");
    } finally {
      setBusy(false);
    }
  }
  function change(code: string) {
    setPostalCode(code);
    setQuote(null);
    setError("");
  }
  return { postalCode, change, calculate, quote, error, busy };
}

export function PostalCodeForm({ state }: { state: ReturnType<typeof useShippingQuote> }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    state.calculate(state.postalCode);
  }
  return (
    <>
      <form onSubmit={submit} className="flex gap-3">
        <input
          aria-label="Código postal"
          value={state.postalCode}
          onChange={(event) => state.change(event.target.value)}
          placeholder="Tu código postal (ej. 5500)"
          maxLength={10}
          required
          className="min-w-0 flex-1 rounded-full border border-[var(--line)] bg-[var(--paper)] px-5 py-3 text-sm outline-none focus:border-[var(--accent)]"
        />
        <button
          disabled={state.busy}
          className="rounded-full bg-[var(--forest)] px-6 py-3 text-xs text-white disabled:opacity-50"
        >
          {state.busy ? "Calculando..." : "Calcular"}
        </button>
      </form>
      {state.error && (
        <p role="alert" className="mt-3 text-xs text-red-500">
          {state.error}
        </p>
      )}
    </>
  );
}

export function ShippingEstimator({ items }: { items: Item[] }) {
  const state = useShippingQuote(items);
  const { quote } = state;
  const row = "flex justify-between gap-4 border-t border-[var(--line)] py-3";
  return (
    <section className="rounded-2xl border border-[var(--line)] p-5">
      <h2 className="mb-1 text-sm">Calculá tu envío</h2>
      <p className="mb-4 text-[11px] text-[var(--muted)]">Enviamos a todo el país.</p>
      <PostalCodeForm state={state} />
      {quote && (
        <div className="mt-4 text-xs" aria-live="polite">
          <p className="mb-2 text-[var(--muted)]">Provincia: {quote.province}</p>
          {quote.home.map((option) => (
            <div key={option.carrier} className={row}>
              <span>
                A domicilio por {carrierNames[option.carrier]}
                <br />
                <span className="text-[var(--muted)]">{option.days} días hábiles</span>
              </span>
              <span>{price(option.cost)}</span>
            </div>
          ))}
          {quote.points.map((point) => (
            <div key={point.id} className={row}>
              <span>
                {point.name}
                <br />
                <span className="text-[var(--muted)]">
                  {point.address} · {point.days} días hábiles
                </span>
              </span>
              <span>{price(point.cost)}</span>
            </div>
          ))}
          <div className={row}>
            <span>
              Retiro en {STORE.name}
              <br />
              <span className="text-[var(--muted)]">
                {STORE.address} · {STORE.hours}
              </span>
            </span>
            <span>Gratis</span>
          </div>
          <p className="mt-2 text-[10px] text-[var(--muted)]">
            Valores aproximados de demostración, no son tarifas oficiales.
          </p>
        </div>
      )}
    </section>
  );
}
