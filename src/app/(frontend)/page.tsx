import Image from "next/image";
import Link from "next/link";
import { getProducts } from "@/lib/catalog";
import { Icon } from "@/components/icons";
import { Catalog } from "@/components/catalog-ui";

export default async function HomePage() {
  const products = await getProducts();
  return (
    <main>
      <section className="relative mx-4 min-h-[580px] overflow-hidden rounded-[20px] text-[#fffef6] sm:mx-6 lg:mx-10 lg:min-h-[556px]">
        <Image
          src="/images/portada.webp"
          alt="Luz de la mañana entre monsteras y helechos en nuestro invernadero"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[65%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#13281bd9] via-[#15291b50] to-transparent" />
        <div className="relative mx-auto max-w-[1250px] px-7 pb-16 pt-16 sm:px-12 lg:pb-16 lg:pt-[68px]">
          <p className="mb-6 flex items-center gap-2 text-[10px] font-medium tracking-[2.5px]">
            <span className="h-px w-6 bg-[#d4dfbc]" />
            UN POCO MÁS CERCA DE LO NATURAL
          </p>
          <h1 className="max-w-[620px] font-serif text-[58px] leading-[1.03] tracking-[-1.8px] sm:text-[76px] lg:text-[82px]">
            Tu casa, más verde.
            <br />
            Tu vida, <em className="font-normal text-[#e0e8bf]">más viva.</em>
          </h1>
          <p className="mt-6 max-w-[355px] text-[13px] leading-[1.9] text-white/80">
            Plantas que transforman espacios y te hacen bien.
            <br className="hidden sm:block" /> Encontrá esa compañera verde que va con vos.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link
              href="/tienda"
              className="group flex items-center gap-7 rounded-full bg-[#f2f0dc] py-4 pl-7 pr-5 text-[12px] font-medium text-[#294231] transition-colors hover:bg-white"
            >
              Encontrá tu planta
              <Icon
                name="arrow"
                width="18"
                height="18"
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
            <Link
              href="/nosotros"
              className="flex items-center gap-2 border-b border-white/40 pb-1 text-[12px]"
            >
              Conocé nuestra raíz
              <Icon name="arrow" width="14" height="14" />
            </Link>
          </div>
        </div>
        <div className="absolute right-10 top-8 hidden h-28 w-28 items-center justify-center rounded-full border border-[#f4f1d680] text-[#f4f1d6] lg:flex">
          <div className="absolute inset-2 rounded-full border border-[#f4f1d640]" />
          <div className="text-center">
            <span className="block text-[8px] tracking-[1.8px]">CULTIVAMOS</span>
            <Icon name="sprout" width="32" height="32" className="mx-auto my-1" />
            <span className="text-[8px] tracking-[1.8px]">BIENESTAR</span>
          </div>
        </div>
        <div className="absolute bottom-7 right-9 hidden items-center gap-4 rounded-xl border border-white/25 bg-white/10 px-5 py-4 backdrop-blur-md md:flex">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3f1d9] text-[#37543c]">
            <Icon name="leaf" width="21" />
          </span>
          <div>
            <p className="font-serif text-xl">De nuestro vivero a tu hogar</p>
            <p className="mt-1 text-[10px] text-white/70">Elegidas a mano. Cuidadas con amor.</p>
          </div>
        </div>
        <span className="absolute bottom-7 left-12 hidden items-center gap-2 text-[9px] tracking-[1.5px] text-white/65 sm:flex">
          <span className="h-1 w-6 rounded-full bg-[#e4ebc9]" />
          <span className="h-1 w-1 rounded-full bg-white/40" />
          <span className="h-1 w-1 rounded-full bg-white/40" />
          UN NUEVO COMIENZO, UNA NUEVA PLANTA
        </span>
      </section>
      <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-y-7 border-b border-[var(--line)] px-6 py-9 md:grid-cols-4 lg:px-4">
        {[
          ["truck", "Verde a domicilio", "Envíos a todo el país"],
          ["sprout", "Crecen con vos", "Plantas sanas, raíces fuertes"],
          ["shield", "Comprá con tranquilidad", "Pago seguro y protegido"],
          ["chat", "No estás solo en esto", "Te ayudamos a cuidarlas"],
        ].map(([icon, title, text], i) => (
          <div
            key={title}
            className={`flex items-center justify-start gap-3 md:justify-center ${i ? "md:border-l md:border-[var(--line)]" : ""}`}
          >
            <Icon
              name={icon}
              width="29"
              height="29"
              className="shrink-0 text-[var(--accent)]"
              strokeWidth="1.2"
            />
            <div>
              <p className="text-[11px] font-medium">{title}</p>
              <p className="mt-1 text-[9px] text-[var(--muted)]">{text}</p>
            </div>
          </div>
        ))}
      </div>
      <section className="mx-auto max-w-[1360px] px-6 py-16 lg:px-12 lg:py-[70px]">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="mb-3 flex items-center gap-2 text-[9px] tracking-[2px] text-[var(--accent)]">
              <Icon name="sprout" width="15" height="15" />
              NATURALEZA QUE ENAMORA
            </p>
            <h2 className="font-serif text-[39px] leading-tight tracking-[-.7px] sm:text-[45px]">
              Tus próximas <em className="font-normal">favoritas.</em>
            </h2>
          </div>
          <Link
            href="/tienda"
            className="mb-2 flex shrink-0 items-center gap-3 border-b border-[var(--line)] pb-2 text-[11px] max-sm:hidden"
          >
            Explorar toda la tienda
            <Icon name="arrow" width="17" height="17" />
          </Link>
        </div>
        <Catalog products={products} home />
        <Link
          href="/tienda"
          className="mt-8 flex items-center justify-center gap-3 text-xs underline underline-offset-4 sm:hidden"
        >
          Explorar toda la tienda
          <Icon name="arrow" width="16" />
        </Link>
      </section>
      <section className="mx-4 overflow-hidden rounded-[20px] bg-[var(--soft)] sm:mx-6 lg:mx-10">
        <div className="mx-auto grid max-w-[1250px] gap-8 px-7 py-12 sm:px-10 md:grid-cols-[1fr_1.05fr] md:gap-16 md:py-14">
          <div className="relative min-h-[330px] overflow-hidden rounded-[130px_130px_12px_12px]">
            <Image
              src="/images/invernadero.webp"
              alt="Nuestro pequeño universo de plantas, luz y tierra"
              fill
              sizes="(max-width: 768px) 90vw, 45vw"
              className="object-cover"
            />
            <span className="absolute bottom-5 right-5 rounded-full bg-[#f4f0dd] px-4 py-2 text-[9px] text-[#3d533c]">
              Hecho de tierra, tiempo y amor.
            </span>
          </div>
          <div className="flex flex-col justify-center py-3">
            <p className="mb-4 text-[9px] tracking-[2px] text-[var(--accent)]">NUESTRA RAÍZ</p>
            <h2 className="max-w-md font-serif text-[45px] leading-[1.1] tracking-[-.8px]">
              No solo vendemos plantas.
              <br />
              <em className="font-normal">Cultivamos conexiones.</em>
            </h2>
            <p className="mt-5 max-w-[400px] text-xs leading-[2] text-[var(--muted)]">
              Creemos que una planta puede cambiar mucho más que un rincón. Puede invitarte a bajar
              un cambio, a cuidar y a reconectar con lo simple. Por eso nació Raíz.
            </p>
            <Link
              href="/nosotros"
              className="mt-7 flex w-fit items-center gap-6 rounded-full border border-[var(--ink)] px-6 py-3.5 text-[11px] transition-colors hover:bg-[var(--ink)] hover:text-[var(--paper)]"
            >
              Conocé nuestra historia
              <Icon name="arrow" width="17" height="17" />
            </Link>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-[1360px] gap-10 px-6 py-20 md:grid-cols-[1fr_1.15fr] md:gap-24 lg:px-12">
        <div>
          <p className="mb-4 text-[9px] tracking-[2px] text-[var(--accent)]">
            DE LA DUDA AL PRIMER BROTE
          </p>
          <h2 className="font-serif text-[43px] leading-[1.12]">
            Tu lado verde
            <br />
            <em className="font-normal">empieza acá.</em>
          </h2>
          <p className="mt-5 max-w-xs text-xs leading-7 text-[var(--muted)]">
            No hace falta tener «buena mano». Solo un poquito de curiosidad. Nosotros te
            acompañamos.
          </p>
          <Link
            href="/contacto"
            className="mt-6 inline-flex items-center gap-3 text-xs underline underline-offset-4"
          >
            Hablemos de plantas
            <Icon name="arrow" width="17" />
          </Link>
        </div>
        <div>
          {[
            [
              "¿Y si es mi primera planta?",
              "La sansevieria y el ficus son grandes compañeros para empezar. Explorá el filtro «Fáciles de cuidar» y elegí la que más te guste. Cada planta incluye su guía de cuidados.",
            ],
            [
              "¿Cómo llega mi planta a casa?",
              "La preparamos con protección especial para sus hojas y raíces. Enviamos a todo el país por Correo Argentino o Andreani; también podés retirar en el local o en un punto de retiro. El plazo depende de tu código postal.",
            ],
            [
              "¿Me ayudan después de comprar?",
              "¡Siempre! Podés escribirnos desde Contacto. Contanos dónde está tu planta, cuánta luz recibe y qué te preocupa: te orientamos paso a paso.",
            ],
          ].map(([question, answer], i) => (
            <details
              key={question}
              className="group border-b border-[var(--line)] py-5"
              open={i === 0}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-[13px]">
                {question}
                <Icon
                  name="plus"
                  className="shrink-0 transition-transform group-open:rotate-45"
                  width="17"
                />
              </summary>
              <p className="max-w-[450px] pt-4 text-[11px] leading-[1.9] text-[var(--muted)]">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </section>
      <div className="flex flex-col items-center justify-between gap-5 bg-[#dfe5cf] px-7 py-8 text-[#304831] sm:flex-row sm:px-12">
        <div className="flex items-center gap-4">
          <Icon name="sprout" width="38" height="38" strokeWidth="1" />
          <p className="font-serif text-[28px]">Un hogar más verde empieza con una planta.</p>
        </div>
        <Link href="/tienda" className="flex items-center gap-7 whitespace-nowrap text-xs">
          Encontrá la tuya
          <Icon name="arrow" width="20" />
        </Link>
      </div>
      <Link
        href="/contacto"
        className="fixed bottom-6 right-6 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#31573e] text-white shadow-lg transition-transform hover:scale-105"
        aria-label="¿Te ayudamos? Contactanos"
      >
        <Icon name="chat" width="23" />
      </Link>
    </main>
  );
}
