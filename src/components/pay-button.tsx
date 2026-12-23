"use client";
import { useState } from "react";

// Lleva al cliente a pagar (o a reintentar el pago) en Mercado Pago
export function PayButton({
  orderId,
  label = "Pagar con Mercado Pago",
}: {
  orderId: string;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function pay() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/pago", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const result = await response.json();
      if (result.url) window.location.assign(result.url);
      else {
        setError(result.error ?? "No pudimos iniciar el pago.");
        setBusy(false);
      }
    } catch {
      setError("No hay conexión. Intentá de nuevo.");
      setBusy(false);
    }
  }
  return (
    <span className="inline-block">
      <button
        type="button"
        onClick={pay}
        disabled={busy}
        className="rounded-full bg-[var(--forest)] px-6 py-3 text-xs text-white disabled:opacity-50"
      >
        {busy ? "Abriendo Mercado Pago..." : label}
      </button>
      {error && (
        <span role="alert" className="mt-2 block text-xs text-red-500">
          {error}
        </span>
      )}
    </span>
  );
}
