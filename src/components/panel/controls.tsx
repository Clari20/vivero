"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PasswordInput } from "../password-input";
import { stageName, stages, type Stage } from "@/lib/order-stage";

async function send(body: Record<string, unknown>) {
  const response = await fetch("/api/panel", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "No se pudo completar la operación.");
}

function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No hay conexión.");
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run };
}

const field = "w-full rounded-lg border border-[#cfd5c8] bg-white px-3 py-2.5 text-sm";
const button = "rounded-lg bg-[#2f6b45] px-4 py-2.5 text-sm text-white disabled:opacity-60";

export function AccessForm({ setup }: { setup: boolean }) {
  const { busy, error, run } = useAction();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (setup && data.password !== data.repeat)
      return void run(async () => {
        throw new Error("Las contraseñas no coinciden.");
      });
    run(() => send({ ...data, operation: setup ? "setup" : "login" }));
  }
  return (
    <form method="post" onSubmit={submit} className="space-y-4">
      <label className="block text-sm">
        Email
        <input
          className={`${field} mt-1`}
          name="email"
          type="email"
          autoComplete="username"
          required
        />
      </label>
      <label className="block text-sm">
        Contraseña
        <PasswordInput
          wrapper="mt-1"
          className={field}
          name="password"
          autoComplete={setup ? "new-password" : "current-password"}
          minLength={setup ? 10 : 1}
          maxLength={128}
          required
        />
      </label>
      {setup && (
        <label className="block text-sm">
          Repetí la contraseña (mínimo 10 caracteres)
          <PasswordInput
            wrapper="mt-1"
            className={field}
            name="repeat"
            autoComplete="new-password"
            minLength={10}
            maxLength={128}
            required
          />
        </label>
      )}
      {error && (
        <p role="alert" className="text-sm text-[#b3261e]">
          {error}
        </p>
      )}
      <button className={`${button} w-full`} disabled={busy}>
        {busy ? "Un momento..." : setup ? "Crear administrador" : "Entrar"}
      </button>
    </form>
  );
}

export function LogoutButton() {
  const { busy, error, run } = useAction();
  return (
    <>
      <button
        disabled={busy}
        onClick={() =>
          run(async () => {
            const response = await fetch("/api/admins/logout", { method: "POST" });
            if (!response.ok) throw new Error("No se pudo cerrar la sesión.");
            await fetch("/api/cuenta", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ operation: "logout" }),
            });
          })
        }
        className="rounded-lg border border-[#cfd5c8] bg-white px-4 py-2 text-sm"
      >
        Cerrar sesión
      </button>
      {error && <span className="text-sm text-[#b3261e]">{error}</span>}
    </>
  );
}

export function SampleControls({ hasSamples }: { hasSamples: boolean }) {
  const { busy, error, run } = useAction();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        className={button}
        disabled={busy}
        onClick={() =>
          run(() => send({ operation: hasSamples ? "sample-delete" : "sample-create" }))
        }
      >
        {busy
          ? "Procesando..."
          : hasSamples
            ? "Borrar datos de ejemplo"
            : "Cargar pedidos de ejemplo"}
      </button>
      {error && (
        <span role="alert" className="text-sm text-[#b3261e]">
          {error}
        </span>
      )}
    </div>
  );
}

export function StageSelect({
  id,
  stage,
  delivery,
  label,
}: {
  id: string;
  stage: Stage;
  delivery: string;
  label: string;
}) {
  const { busy, error, run } = useAction();
  return (
    <>
      <select
        aria-label={label}
        value={stage}
        disabled={busy}
        onChange={(event) =>
          run(() => send({ operation: "order-stage", id, stage: event.target.value }))
        }
        className="rounded-lg border border-[#cfd5c8] bg-white px-2 py-1.5 text-sm disabled:opacity-60"
      >
        {stages.map((value) => (
          <option key={value} value={value}>
            {stageName(value, delivery)}
          </option>
        ))}
      </select>
      {error && (
        <p role="alert" className="mt-1 text-xs text-[#b3261e]">
          {error}
        </p>
      )}
    </>
  );
}

export function StockForm({ id, stock, name }: { id: string; stock: number; name: string }) {
  const { busy, error, run } = useAction();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const value = Number(new FormData(event.currentTarget).get("stock"));
        run(() => send({ operation: "stock", id, stock: value }));
      }}
      className="flex flex-wrap items-center justify-end gap-2"
    >
      <input
        key={stock}
        name="stock"
        type="number"
        min={0}
        step={1}
        required
        defaultValue={stock}
        aria-label={`Stock de ${name}`}
        className="w-20 rounded-lg border border-[#cfd5c8] px-2 py-1.5 text-sm"
      />
      <button
        disabled={busy}
        aria-label={`Guardar stock de ${name}`}
        className="rounded-lg border border-[#2f6b45] px-3 py-1.5 text-sm text-[#2f6b45] disabled:opacity-60"
      >
        Guardar
      </button>
      {error && (
        <span role="alert" className="text-xs text-[#b3261e]">
          {error}
        </span>
      )}
    </form>
  );
}
