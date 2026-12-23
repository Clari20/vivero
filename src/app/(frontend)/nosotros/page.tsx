import Link from "next/link";
import Image from "next/image";
import { Icon } from "@/components/icons";
export const metadata = { title: "Nuestra raíz — Raíz" };
export default function AboutPage() {
  return (
    <main>
      <section className="mx-auto max-w-[1250px] px-6 pb-14 pt-9">
        <p className="mb-10 text-[10px] text-[var(--muted)]">
          <Link href="/">Inicio</Link>
          <span className="mx-3">/</span>Nuestra raíz
        </p>
        <div className="mx-auto max-w-3xl py-6 text-center">
          <p className="mb-5 text-[10px] tracking-[2.5px] text-[var(--accent)]">
            HECHOS DE TIERRA Y DE HISTORIAS
          </p>
          <h1 className="font-serif text-[55px] leading-[1.05] sm:text-[76px]">
            Todo lo que vale la pena
            <br />
            <em className="font-normal">empieza con una raíz.</em>
          </h1>
          <p className="mx-auto mt-7 max-w-lg text-sm leading-8 text-[var(--muted)]">
            Somos un vivero con una idea simple: acercarte a la naturaleza, una planta a la vez. Sin
            complicaciones. Con paciencia, tierra y mucho amor.
          </p>
        </div>
      </section>
      <div className="relative mx-5 h-[400px] overflow-hidden rounded-[22px] sm:mx-10 sm:h-[500px]">
        <Image
          src="/images/invernadero.webp"
          alt="La calma de nuestro universo botánico, lleno de hojas y luz natural"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14261ca6] to-transparent" />
        <p className="absolute bottom-10 left-8 font-serif text-4xl text-[#f5f2e7] sm:left-14 sm:text-5xl">
          La naturaleza no se apura.
          <br />
          <em>Nosotros aprendemos de ella.</em>
        </p>
      </div>
      <section className="mx-auto grid max-w-[1150px] gap-10 px-6 py-20 md:grid-cols-2 md:gap-24">
        <div>
          <p className="mb-5 text-[10px] tracking-[2px] text-[var(--accent)]">POR QUÉ RAÍZ</p>
          <h2 className="font-serif text-5xl leading-[1.1]">
            Más que decorar.
            <br />
            <em className="font-normal">Habitar distinto.</em>
          </h2>
        </div>
        <div className="space-y-5 text-sm leading-8 text-[var(--muted)]">
          <p>
            Raíz nace de esas pequeñas cosas: una hoja nueva, las manos en la tierra, la luz de la
            mañana entrando por la ventana. De descubrir que cuidar algo vivo también es una manera
            de cuidarnos.
          </p>
          <p>
            Elegimos cada planta pensando en la vida real. En los departamentos con poca luz, en
            quienes recién empiezan y en quienes ya no saben dónde poner otra maceta. Hay verde para
            todos.
          </p>
          <p>
            Este vivero digital es un proyecto de portfolio creado para mostrar cómo el diseño y la
            tecnología pueden sentirse tan cercanos como la naturaleza.
          </p>
        </div>
      </section>
      <section className="bg-[var(--soft)] px-6 py-16">
        <div className="mx-auto max-w-[1150px]">
          <p className="text-center text-[10px] tracking-[2px] text-[var(--accent)]">
            LO QUE NOS HACE CRECER
          </p>
          <h2 className="mb-12 mt-4 text-center font-serif text-5xl">
            Nuestras raíces, bien firmes.
          </h2>
          <div className="grid gap-9 md:grid-cols-3">
            {[
              [
                "sprout",
                "Cuidado de verdad",
                "Cada planta merece tiempo y atención. Por eso la elegimos sana, fuerte y lista para un nuevo comienzo.",
              ],
              [
                "leaf",
                "Naturaleza cotidiana",
                "No necesitás un jardín enorme. Un pequeño rincón puede convertirse en tu lugar favorito.",
              ],
              [
                "chat",
                "Siempre cerca",
                "Acompañarte es parte de nuestra esencia. Las dudas también son una forma de aprender a cuidar.",
              ],
            ].map(([icon, title, text]) => (
              <div
                key={title}
                className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-8"
              >
                <Icon
                  name={icon}
                  width="32"
                  height="32"
                  strokeWidth="1"
                  className="text-[var(--accent)]"
                />
                <h3 className="mt-6 font-serif text-3xl">{title}</h3>
                <p className="mt-4 text-xs leading-7 text-[var(--muted)]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="px-6 py-20 text-center">
        <Icon name="sprout" width="42" height="42" className="mx-auto mb-5 text-[var(--accent)]" />
        <h2 className="font-serif text-5xl">¿Empezamos a crecer juntos?</h2>
        <Link
          href="/tienda"
          className="mx-auto mt-8 flex w-fit items-center gap-8 rounded-full bg-[var(--forest)] px-7 py-4 text-xs text-white"
        >
          Encontrá tu planta
          <Icon name="arrow" width="18" />
        </Link>
      </section>
    </main>
  );
}
