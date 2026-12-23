import Link from "next/link";
import { getPayloadClient } from "@/lib/payload";
import { currentAdmin, setupAllowed } from "@/lib/admin-auth";
import { categoryLabels, periodStart, summarize } from "@/lib/stats";
import { carrierNames, deliveryNames } from "@/lib/shipping";
import {
  AccessForm,
  LogoutButton,
  SampleControls,
  StageSelect,
  StockForm,
} from "@/components/panel/controls";
import { stageName, stages } from "@/lib/order-stage";
import { paymentLabel } from "@/lib/payment";
import { LOW_STOCK } from "@/lib/stock";
import { SalesChart } from "@/components/panel/sales-chart";

export const dynamic = "force-dynamic";

const money = (value: number) =>
  "$" + new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(value);
const date = (value: string) =>
  new Date(value).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" });

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-xl border border-[#e0e4da] bg-white p-5">
      <h2 className="mb-4 text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Bars({ rows, unit }: { rows: { label: string; value: number }[]; unit: string }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  if (!rows.some((row) => row.value))
    return <p className="text-sm text-[#6b766e]">Sin datos en este período.</p>;
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.label} title={`${row.label}: ${row.value} ${unit}`}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span>{row.label}</span>
            <span className="text-[#58665d]">
              {row.value} {unit}
            </span>
          </div>
          <div
            className="h-3 rounded-r-[4px] bg-[#2f7d4f]"
            style={{ width: `${(row.value / max) * 100}%` }}
          />
        </li>
      ))}
    </ul>
  );
}

export default async function PanelPage({
  searchParams,
}: {
  searchParams: Promise<{ dias?: string; estado?: string }>;
}) {
  const admin = await currentAdmin();
  if (!admin) {
    const setup = await setupAllowed();
    return (
      <main className="mx-auto max-w-sm px-5 py-16">
        <h1 className="text-2xl font-semibold">
          {setup ? "Creá tu cuenta de administración" : "Panel de Raíz"}
        </h1>
        <p className="mb-6 mt-2 text-sm text-[#58665d]">
          {setup
            ? "Es la primera vez: elegí el email y la contraseña con los que vas a entrar."
            : "Ingresá con tu cuenta de administración."}
        </p>
        <AccessForm setup={setup} />
        <Link href="/" className="mt-6 inline-block text-sm underline">
          Volver a la tienda
        </Link>
      </main>
    );
  }
  const params = await searchParams;
  const stageFilter = stages.find((value) => value === params.estado);
  const requested = Number(params.dias);
  const days = [7, 30, 90].includes(requested) ? requested : 30;
  const since = periodStart(days).toISOString();
  const payload = await getPayloadClient();
  const [orders, recent, customers, samples, messages, products] = await Promise.all([
    payload.find({
      overrideAccess: true,
      collection: "orders",
      pagination: false,
      depth: 1,
      where: { createdAt: { greater_than_equal: since } },
    }),
    payload.find({
      overrideAccess: true,
      collection: "orders",
      limit: 25,
      depth: 1,
      sort: "-createdAt",
      where: stageFilter ? { stage: { equals: stageFilter } } : {},
    }),
    payload.count({
      overrideAccess: true,
      collection: "users",
      where: { createdAt: { greater_than_equal: since } },
    }),
    payload.count({
      overrideAccess: true,
      collection: "orders",
      where: { sample: { equals: true } },
    }),
    payload.find({ overrideAccess: true, collection: "messages", limit: 5, sort: "-createdAt" }),
    payload.find({
      overrideAccess: true,
      collection: "products",
      pagination: false,
      depth: 0,
      sort: "name",
    }),
  ]);
  const stats = summarize(orders.docs, days);
  const byStock = [...products.docs].sort((a, b) => a.stock - b.stock);
  const outOfStock = byStock.filter((product) => product.stock === 0);
  const lowStock = byStock.filter((product) => product.stock > 0 && product.stock <= LOW_STOCK);
  const paused = products.docs.filter((product) => !product.available);
  const pending = await Promise.all(
    stages.map(async (value) => ({
      value,
      total: (
        await payload.count({
          overrideAccess: true,
          collection: "orders",
          where: { stage: { equals: value } },
        })
      ).totalDocs,
    })),
  );
  const byCategory = Object.keys(categoryLabels)
    .filter((key) => key !== "otros")
    .map((key) => ({
      label: categoryLabels[key],
      value: products.docs.filter((product) => product.category === key).length,
    }));
  return (
    <main className="mx-auto max-w-[1200px] px-5 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Panel de Raíz</h1>
          <p className="text-sm text-[#58665d]">{admin.email}</p>
        </div>
        <nav className="flex flex-wrap items-center gap-3 text-sm">
          <Link href="/" className="underline">
            Ver tienda
          </Link>
          <a href="/admin/collections/products" className="underline">
            Editar productos
          </a>
          <a href="/admin/collections/messages" className="underline">
            Ver consultas
          </a>
          <LogoutButton />
        </nav>
      </header>

      {(outOfStock.length > 0 || lowStock.length > 0) && (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-[#e0a39d] bg-[#fdeceb] px-4 py-3 text-sm"
        >
          <p className="font-semibold">⚠ Alerta de stock</p>
          {outOfStock.length > 0 && (
            <p className="mt-1">
              Sin stock ({outOfStock.length}): {outOfStock.map((p) => p.name).join(", ")}
            </p>
          )}
          {lowStock.length > 0 && (
            <p className="mt-1">
              Quedan pocas ({lowStock.length}):{" "}
              {lowStock.map((p) => `${p.name} (${p.stock})`).join(", ")}
            </p>
          )}
          <a href="#stock" className="mt-1 inline-block underline">
            Actualizar stock
          </a>
        </div>
      )}
      <div className="my-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2" aria-label="Período">
          {[7, 30, 90].map((value) => (
            <Link
              key={value}
              href={`/panel?dias=${value}`}
              aria-current={days === value ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-sm ${days === value ? "border-[#2f6b45] bg-[#2f6b45] text-white" : "border-[#cfd5c8] bg-white"}`}
            >
              Últimos {value} días
            </Link>
          ))}
        </div>
        <SampleControls hasSamples={samples.totalDocs > 0} />
      </div>
      {samples.totalDocs > 0 && (
        <p className="mb-5 rounded-lg border border-[#e3c779] bg-[#fdf5dc] px-4 py-3 text-sm">
          Hay datos de ejemplo cargados: las cifras incluyen pedidos y clientes inventados.
        </p>
      )}

      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Ventas (con envío)", money(stats.sales)],
          ["Pedidos", String(stats.count)],
          ["Promedio por pedido", money(stats.average)],
          ["Clientes nuevos", String(customers.totalDocs)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-[#e0e4da] bg-white p-5">
            <p className="text-sm text-[#58665d]">{label}</p>
            <p className="mt-2 text-3xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-5">
        <Card title="Ventas por día">
          <SalesChart days={stats.daily} />
          <details className="mt-4 text-sm">
            <summary>Ver como tabla</summary>
            <div className="mt-3 max-h-64 overflow-auto">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Pedidos</th>
                    <th>Ventas</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.daily.map((day) => (
                    <tr key={day.date} className="border-t border-[#eef0ea]">
                      <td className="py-1">{day.date.split("-").reverse().join("/")}</td>
                      <td>{day.orders}</td>
                      <td>{money(day.sales)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </Card>
        <div className="grid gap-5 lg:grid-cols-2">
          <Card title="Unidades vendidas por categoría">
            <Bars rows={stats.categories} unit="u." />
          </Card>
          <Card title="Los 5 más vendidos">
            <Bars
              rows={stats.top.map((product) => ({ label: product.name, value: product.units }))}
              unit="u."
            />
          </Card>
          <Card title="Forma de entrega">
            <Bars
              rows={[
                { label: "Envío a domicilio", value: stats.delivery.home },
                { label: "Punto de retiro", value: stats.delivery.point },
                { label: "Retiro en el local", value: stats.delivery.pickup },
              ]}
              unit="pedidos"
            />
          </Card>
          <Card title="Forma de pago elegida">
            <Bars
              rows={[
                { label: "Tarjeta", value: stats.payment.card },
                { label: "Transferencia", value: stats.payment.transfer },
                { label: "Mercado Pago (pagados)", value: stats.payment.mercadopago },
              ]}
              unit="pedidos"
            />
          </Card>
        </div>
        <Card title="Pedidos y estados">
          <nav aria-label="Filtrar por estado" className="mb-4 flex flex-wrap gap-2 text-sm">
            {[{ value: undefined, total: null }, ...pending].map(({ value, total }) => (
              <Link
                key={value ?? "todos"}
                href={`/panel?dias=${days}${value ? `&estado=${value}` : ""}`}
                scroll={false}
                aria-current={stageFilter === value ? "true" : undefined}
                className={`rounded-full border px-3 py-1.5 ${stageFilter === value ? "border-[#2f6b45] bg-[#2f6b45] text-white" : "border-[#cfd5c8]"}`}
              >
                {value ? `${stageName(value, "home")} (${total})` : "Todos"}
              </Link>
            ))}
          </nav>
          {!recent.docs.length ? (
            <p className="text-sm text-[#6b766e]">No hay pedidos para mostrar.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-sm [&_td]:pr-3 [&_th]:pr-3">
                <thead className="text-[#58665d]">
                  <tr>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>Productos</th>
                    <th>Entrega</th>
                    <th>Pago</th>
                    <th>Total</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.docs.map((order) => (
                    <tr key={order.id} className="border-t border-[#eef0ea] align-top">
                      <td className="py-2">{date(order.createdAt)}</td>
                      <td className="py-2">
                        {typeof order.owner === "object" ? order.owner.name : "—"}
                        {order.sample ? " (ejemplo)" : ""}
                      </td>
                      <td className="py-2">
                        {order.items
                          .map(
                            (item) =>
                              `${item.quantity} × ${typeof item.product === "object" ? item.product.name : "Producto borrado"}`,
                          )
                          .join(", ")}
                      </td>
                      <td className="py-2">
                        {deliveryNames[order.delivery]}
                        {order.carrier ? ` (${carrierNames[order.carrier]})` : ""}
                      </td>
                      <td className="py-2">{paymentLabel(order)}</td>
                      <td className="py-2">{money(order.total ?? 0)}</td>
                      <td className="py-2">
                        <StageSelect
                          id={order.id}
                          stage={order.stage}
                          delivery={order.delivery}
                          label={`Estado del pedido ${order.id.slice(0, 8)}`}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <div id="stock">
          <Card title="Control de stock">
            <p className="mb-3 text-sm text-[#58665d]">
              Ordenado de menor a mayor. Cada compra descuenta unidades; avisamos desde {LOW_STOCK}.
            </p>
            <ul className="max-h-96 overflow-auto pr-2">
              {byStock.map((product) => (
                <li
                  key={product.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eef0ea] py-2 text-sm"
                >
                  <span>
                    {product.name}
                    {product.stock <= LOW_STOCK && (
                      <strong className="ml-2 text-[#b3261e]">
                        {product.stock === 0 ? "Sin stock" : "Poco stock"}
                      </strong>
                    )}
                  </span>
                  <StockForm id={product.id} stock={product.stock} name={product.name} />
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <Card title="Catálogo">
            <Bars rows={byCategory} unit="productos" />
            <p className="mt-4 text-sm">
              Pausados:{" "}
              {paused.length ? paused.map((product) => product.name).join(", ") : "ninguno"}
            </p>
          </Card>
          <Card title="Últimas consultas">
            {!messages.docs.length && (
              <p className="text-sm text-[#6b766e]">Todavía no hay consultas.</p>
            )}
            <ul className="space-y-3 text-sm">
              {messages.docs.map((message) => (
                <li key={message.id} className="border-b border-[#eef0ea] pb-3">
                  <p className="font-medium">
                    {message.name} · {date(message.createdAt)}
                  </p>
                  <p className="break-words text-[#58665d]">{message.email}</p>
                  <p className="mt-1 line-clamp-3 break-words">{message.message}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </main>
  );
}
