"use client";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Icon } from "./icons";

type Message = { role: "user" | "model"; text: string };
const greeting: Message = {
  role: "model",
  text: "¡Hola! Soy el asistente de Raíz. Puedo ayudarte a elegir una planta, calcular envíos o resolver dudas de cuidado. ¿Qué necesitás?",
};
const suggestions = [
  "¿Qué plantas me recomendás si tengo gatos?",
  "Busco algo fácil de cuidar",
  "¿Cómo funciona el envío?",
];

// Convierte los enlaces a productos y el **negrita** en elementos
function format(text: string): ReactNode[] {
  return text.split(/(\/plantas\/[a-z0-9-]+|\*\*[^*]+\*\*)/g).map((part, i) => {
    if (part.startsWith("/plantas/"))
      return (
        <Link key={i} href={part} className="underline underline-offset-2">
          ver producto
        </Link>
      );
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    return part;
  });
}

export function ChatWidget() {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([greeting]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    fetch("/api/chat", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => setEnabled(Boolean(data.enabled)))
      .catch(() => {});
    try {
      const saved = JSON.parse(sessionStorage.getItem("raiz-chat") ?? "null");
      if (Array.isArray(saved) && saved.length) setMessages(saved);
    } catch {}
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem("raiz-chat", JSON.stringify(messages.slice(-30)));
    } catch {}
    end.current?.scrollIntoView({ block: "end" });
  }, [messages, busy, open]);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  async function send(value: string) {
    const content = value.trim();
    if (!content || busy) return;
    const next: Message[] = [...messages, { role: "user", text: content }];
    setMessages(next);
    setText("");
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const result = await response.json();
      if (result.reply) setMessages([...next, { role: "model", text: result.reply }]);
      else setError(result.error ?? "No pudimos responder. Intentá de nuevo.");
    } catch {
      setError("No hay conexión. Intentá de nuevo.");
    } finally {
      setBusy(false);
    }
  }
  if (!enabled) return null;
  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3 max-sm:bottom-3 max-sm:right-3">
      {open && (
        <section
          aria-label="Asistente de Raíz"
          onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
          className="flex h-[min(560px,calc(100vh-120px))] w-[min(380px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--paper)] shadow-2xl"
        >
          <header className="flex items-center justify-between bg-[var(--forest)] px-5 py-4 text-white">
            <div>
              <p className="font-serif text-lg">Asistente Raíz</p>
              <p className="text-[10px] opacity-70">Respuestas generadas con IA, pueden fallar.</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Cerrar el chat"
              className="rounded-full px-3 py-1 text-lg leading-none"
            >
              ×
            </button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm" aria-live="polite">
            {messages.map((message, i) => (
              <p
                key={i}
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 leading-6 ${message.role === "user" ? "ml-auto bg-[var(--forest)] text-white" : "bg-[var(--soft)]"}`}
              >
                {message.role === "user" ? message.text : format(message.text)}
              </p>
            ))}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => send(suggestion)}
                    className="rounded-full border border-[var(--line)] px-3 py-2 text-left text-xs"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
            {busy && <p className="text-xs text-[var(--muted)]">Escribiendo...</p>}
            {error && (
              <p role="alert" className="text-xs text-red-500">
                {error}
              </p>
            )}
            <div ref={end} />
          </div>
          <form
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              send(text);
            }}
            className="flex gap-2 border-t border-[var(--line)] p-3"
          >
            <input
              ref={input}
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={600}
              aria-label="Tu mensaje"
              placeholder="Escribí tu pregunta..."
              className="min-w-0 flex-1 rounded-full border border-[var(--line)] bg-transparent px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            />
            <button
              disabled={busy || !text.trim()}
              className="rounded-full bg-[var(--forest)] px-5 text-xs text-white disabled:opacity-50"
            >
              Enviar
            </button>
          </form>
        </section>
      )}
      <button
        onClick={() => setOpen(!open)}
        aria-label={open ? "Cerrar el chat" : "Abrir el chat con el asistente"}
        aria-expanded={open}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--forest)] text-white shadow-lg"
      >
        <Icon name="chat" width="26" height="26" />
      </button>
    </div>
  );
}
