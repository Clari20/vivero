"use client";
import { useState, type InputHTMLAttributes } from "react";

// Campo de contraseña con botón para mostrarla u ocultarla
export function PasswordInput({
  className = "",
  wrapper = "mt-2",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { wrapper?: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <span className={`relative block ${wrapper}`}>
      <input {...props} type={visible ? "text" : "password"} className={`${className} !pr-12`} />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        aria-pressed={visible}
        title={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 opacity-70 hover:opacity-100"
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          {visible && <path d="M4 20 20 4" />}
        </svg>
      </button>
    </span>
  );
}
