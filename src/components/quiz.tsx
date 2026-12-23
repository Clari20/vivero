"use client";
import { useState } from "react";
import type { Product } from "@/payload-types";
import { isPlant, normalize } from "@/lib/text";
import { unitsLeft } from "@/lib/stock";
import { ProductCard } from "./catalog-ui";

const questions = [
  {
    title: "¿Dónde va a vivir tu planta?",
    options: [
      ["interior", "Adentro"],
      ["exterior", "Afuera"],
    ],
  },
  {
    title: "¿Cuánta luz tiene ese lugar?",
    options: [
      ["poca", "Poca luz"],
      ["media", "Luz clara, sin sol directo"],
      ["mucha", "Sol directo"],
    ],
  },
  {
    title: "¿Cuánto tiempo querés dedicarle?",
    options: [
      ["poco", "Poco: que sea fácil"],
      ["bastante", "Me gusta cuidarla"],
    ],
  },
  {
    title: "¿Tenés mascotas?",
    options: [
      ["si", "Sí"],
      ["no", "No"],
    ],
  },
];

// La luz es un texto libre en el panel, por eso se clasifica por palabras
function lightLevel(text: string) {
  const value = normalize(text);
  if (/poca|baja|sombra/.test(value)) return "poca";
  if (/indirect|sin sol/.test(value)) return "media";
  if (/\bsol\b|\bdirecta/.test(value)) return "mucha";
  return "media";
}

function recommend(products: Product[], [place, light, time, pets]: string[]) {
  return products
    .filter(
      (product) =>
        isPlant(product.category) &&
        unitsLeft(product) > 0 &&
        product.category === place &&
        // Si hay poco tiempo solo se muestran las fáciles de cuidar
        (time !== "poco" || product.easy) &&
        // Con mascotas solo se muestran plantas marcadas como aptas
        (pets === "no" || product.petFriendly),
    )
    .map((product) => ({
      product,
      score: lightLevel(product.light ?? "") === light ? 1 : 0,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}

export function Quiz({ products }: { products: Product[] }) {
  const [answers, setAnswers] = useState<string[]>([]);
  const question = questions[answers.length];
  if (question)
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[var(--line)] p-7 sm:p-9">
        <p className="text-xs text-[var(--muted)]">
          Pregunta {answers.length + 1} de {questions.length}
        </p>
        <h2 className="mb-7 mt-3 font-serif text-3xl">{question.title}</h2>
        <div className="flex flex-col gap-3">
          {question.options.map(([value, label]) => (
            <button
              key={`${answers.length}-${value}`}
              onClick={() => setAnswers([...answers, value])}
              className="rounded-full border border-[var(--line)] px-6 py-4 text-sm transition-colors hover:bg-[var(--soft)]"
            >
              {label}
            </button>
          ))}
        </div>
        {answers.length > 0 && (
          <button
            onClick={() => setAnswers(answers.slice(0, -1))}
            className="mt-6 text-xs underline underline-offset-4"
          >
            Volver
          </button>
        )}
      </div>
    );
  const results = recommend(products, answers);
  const [, light] = answers;
  const exactLight = results.some(({ product }) => lightLevel(product.light ?? "") === light);
  return (
    <div>
      <h2 className="font-serif text-3xl">
        {results.length
          ? "Estas pueden ir con vos"
          : "No encontramos una planta para esa combinación"}
      </h2>
      <p className="mb-8 mt-3 text-sm text-[var(--muted)]">
        {results.length
          ? exactLight
            ? "Ordenadas según tus respuestas. Revisá la ficha de cada una antes de elegir."
            : "Ninguna coincide exactamente con tu luz. Revisá la ficha de cada una antes de elegir."
          : "Probá con otras respuestas o escribinos desde Contacto."}
      </p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4 md:gap-x-6">
        {results.map(({ product }) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <button onClick={() => setAnswers([])} className="mt-9 text-sm underline underline-offset-4">
        Hacer el test otra vez
      </button>
    </div>
  );
}
