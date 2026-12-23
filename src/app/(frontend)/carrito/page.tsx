import { Checkout } from "@/components/forms";
export const metadata = { title: "Tu selección verde — Raíz" };
export default function CartPage() {
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1360px] px-6 pb-20 pt-10 lg:px-12">
      <Checkout />
    </main>
  );
}
