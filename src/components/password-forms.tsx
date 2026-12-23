"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PasswordInput } from "./password-input";

const field =
  "mt-2 w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-4 py-3.5 text-sm outline-none focus:border-[var(--accent)]";
const primary =
  "w-full rounded-full bg-[var(--forest)] px-6 py-4 text-sm text-white disabled:opacity-50";

function useAccountRequest() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  async function send(event: FormEvent<HTMLFormElement>, extra: Record<string, string>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/cuenta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, ...extra }),
      });
      const result = await response.json();
      if (result.error) setError(result.error);
      else setDone(true);
    } catch {
      setError("No hay conexión. Intentá de nuevo.");
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, done, send };
}

export function ForgotForm() {
  const { busy, error, done, send } = useAccountRequest();
  if (done)
    return (
      <p role="status" className="text-sm leading-7">
        Si hay una cuenta con ese email, te enviamos un enlace para cambiar la contraseña.
      </p>
    );
  return (
    <form onSubmit={(event) => send(event, { operation: "forgot" })} className="space-y-5">
      <label className="block text-xs">
        Email
        <input className={field} name="email" type="email" autoComplete="email" required />
      </label>
      {error && (
        <p role="alert" className="text-xs text-red-500">
          {error}
        </p>
      )}
      <button className={primary} disabled={busy}>
        {busy ? "Enviando..." : "Enviarme el enlace"}
      </button>
    </form>
  );
}

export function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const { busy, error, done, send } = useAccountRequest();
  if (done)
    return (
      <p role="status" className="text-sm leading-7">
        Tu contraseña se cambió.{" "}
        <Link href="/cuenta" className="underline underline-offset-4">
          Iniciar sesión
        </Link>
      </p>
    );
  return (
    <form onSubmit={(event) => send(event, { operation: "reset", token })} className="space-y-5">
      <label className="block text-xs">
        Contraseña nueva
        <PasswordInput
          wrapper="mt-0"
          className={field}
          name="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={128}
        />
      </label>
      {error && (
        <p role="alert" className="text-xs text-red-500">
          {error}
        </p>
      )}
      <button className={primary} disabled={busy}>
        {busy ? "Guardando..." : "Cambiar contraseña"}
      </button>
    </form>
  );
}
