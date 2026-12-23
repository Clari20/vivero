import { Account } from "@/components/forms";
export const metadata = { title: "Tu rincón verde — Raíz" };
export default function AccountPage() {
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1360px] px-6 pb-20 pt-10 lg:px-12">
      <Account />
    </main>
  );
}
