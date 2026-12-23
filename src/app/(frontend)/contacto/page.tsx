import Link from "next/link";
import { Icon } from "@/components/icons";
import { ContactForm } from "@/components/forms";
import { STORE } from "@/lib/shipping";
export const metadata = { title: "Hablemos de plantas — Raíz" };
export default function ContactPage() {
  return (
    <main className="mx-auto max-w-[1250px] px-6 pb-20 pt-9">
      <p className="mb-10 text-[10px] text-[var(--muted)]">
        <Link href="/">Inicio</Link>
        <span className="mx-3">/</span>Contacto
      </p>
      <div className="grid gap-12 md:grid-cols-2 md:gap-20">
        <div className="pt-4">
          <p className="mb-4 text-[10px] tracking-[2px] text-[var(--accent)]">ESTAMOS PARA VOS</p>
          <h1 className="font-serif text-6xl leading-[1.05]">
            Las buenas charlas
            <br />
            <em className="font-normal">también florecen.</em>
          </h1>
          <p className="mt-6 max-w-sm text-sm leading-7 text-[var(--muted)]">
            ¿Una duda con tu planta? ¿Buscás verde para un espacio especial? Contanos. Nos encanta
            ayudar a que las cosas crezcan.
          </p>
          <div className="mt-10 space-y-7">
            <div className="flex gap-4">
              <span className="h-fit rounded-full bg-[var(--soft)] p-3">
                <Icon name="chat" />
              </span>
              <div>
                <h2 className="text-sm">Un espacio para escucharte</h2>
                <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                  Dejanos tu consulta en el formulario.
                  <br />
                  Quedará guardada de forma privada.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="h-fit rounded-full bg-[var(--soft)] p-3">
                <Icon name="pin" />
              </span>
              <div>
                <h2 className="text-sm">Con raíces en Buenos Aires</h2>
                <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                  {STORE.address}
                  <br />
                  Dirección de demostración, sin local físico operativo.
                </p>
              </div>
            </div>
          </div>
        </div>
        <ContactForm />
      </div>
      <div className="mt-20 grid gap-8 md:grid-cols-2">
        <section id="envios" className="scroll-mt-12 rounded-2xl bg-[var(--soft)] p-8">
          <Icon name="truck" width="32" height="32" />
          <h2 className="mt-5 font-serif text-3xl">Verde, hasta tu puerta.</h2>
          <p className="mt-4 text-xs leading-7 text-[var(--muted)]">
            Enviamos a todo el país por Correo Argentino o Andreani, a domicilio o a un punto de
            retiro. El costo se calcula con tu código postal, y en CABA y GBA es gratis desde
            $60.000. También podés retirar sin costo en el local: {STORE.address}.
          </p>
          <p className="mt-3 text-[10px] leading-6 text-[var(--muted)]">
            Condiciones de ejemplo. No se gestionan entregas reales desde este sitio.
          </p>
        </section>
        <section id="pagos" className="scroll-mt-12 rounded-2xl border border-[var(--line)] p-8">
          <Icon name="card" width="32" height="32" />
          <h2 className="mt-5 font-serif text-3xl">Simple, de principio a fin.</h2>
          <p className="mt-4 text-xs leading-7 text-[var(--muted)]">
            Explorá el recorrido con transferencia bancaria o tarjeta de crédito y débito, con hasta
            3 cuotas sin interés. Vas a ver el total antes de confirmar.
          </p>
          <p className="mt-3 text-[10px] leading-6 text-[var(--muted)]">
            Checkout de demostración: no se solicitan datos de tarjeta ni se efectúan cobros.
          </p>
        </section>
      </div>
    </main>
  );
}
