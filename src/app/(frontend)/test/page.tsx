import { getProducts } from "@/lib/catalog";
import { Quiz } from "@/components/quiz";

export const metadata = { title: "¿Qué planta va con vos? — Raíz" };

export default async function QuizPage() {
  const products = await getProducts();
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1360px] px-6 pb-20 pt-10 lg:px-12">
      <h1 className="mb-10 text-center font-serif text-5xl">
        ¿Qué planta va <em className="font-normal">con vos?</em>
      </h1>
      <Quiz products={products} />
    </main>
  );
}
