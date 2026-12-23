"use client";
import { useState } from "react";

type Day = { date: string; sales: number; orders: number };
const money = (value: number) =>
  "$" + new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(value);
const short = (date: string) => date.slice(8) + "/" + date.slice(5, 7);

// Redondea el máximo del eje a un número fácil de leer
function niceMax(value: number) {
  if (value <= 0) return 1000;
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 4, 5, 10].map((step) => step * power).find((step) => step >= value)!;
}

export function SalesChart({ days }: { days: Day[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...days.map((day) => day.sales)));
  const every = Math.ceil(days.length / 6);
  const day = active === null ? null : days[active];
  return (
    <div>
      <p className="mb-3 h-5 text-sm text-[#58665d]" aria-live="polite">
        {day
          ? `${short(day.date)}: ${money(day.sales)} · ${day.orders} ${day.orders === 1 ? "pedido" : "pedidos"}`
          : "Pasá el mouse o usá Tab sobre una barra para ver el detalle."}
      </p>
      <div className="flex gap-2">
        <div className="flex h-56 w-20 flex-col justify-between text-right text-[11px] text-[#6b766e]">
          <span className="-translate-y-1.5">{money(max)}</span>
          <span>{money(max / 2)}</span>
          <span className="translate-y-1.5">$0</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative h-56">
            {[0, 50, 100].map((top) => (
              <div
                key={top}
                className="absolute inset-x-0 border-t border-[#e3e6df]"
                style={{ top: `${top}%` }}
              />
            ))}
            <div
              className="absolute inset-0 flex items-stretch gap-[2px]"
              onMouseLeave={() => setActive(null)}
            >
              {days.map((item, i) => (
                <button
                  key={item.date}
                  type="button"
                  aria-label={`${short(item.date)}: ${money(item.sales)}, ${item.orders} pedidos`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="flex min-w-0 flex-1 items-end justify-center"
                >
                  <span
                    className={`w-full max-w-6 rounded-t-[4px] ${active === i ? "bg-[#1c4a2d]" : "bg-[#2f7d4f]"}`}
                    style={{ height: `${(item.sales / max) * 100}%` }}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="mt-2 flex gap-[2px] text-[11px] text-[#6b766e]">
            {days.map((item, i) => (
              <span key={item.date} className="relative h-4 min-w-0 flex-1">
                {i % every === 0 && (
                  <span className="absolute left-0 whitespace-nowrap">{short(item.date)}</span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
