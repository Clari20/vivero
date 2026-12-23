import type { Metadata } from "next";
import "./panel.css";

export const metadata: Metadata = {
  title: "Panel — Raíz",
  robots: { index: false, follow: false },
};

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-[#f4f5f0] text-[#24332a] antialiased">{children}</body>
    </html>
  );
}
