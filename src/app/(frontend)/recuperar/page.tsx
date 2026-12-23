import { ForgotForm } from "@/components/password-forms";

export const metadata = {
  title: "Recuperá tu contraseña — Raíz",
  referrer: "no-referrer" as const,
};

export default function Page() {
  return (
    <main className="mx-auto min-h-[60vh] max-w-md px-6 pb-20 pt-12">
      <h1 className="mb-8 font-serif text-4xl">Recuperá tu contraseña</h1>
      <ForgotForm />
    </main>
  );
}
