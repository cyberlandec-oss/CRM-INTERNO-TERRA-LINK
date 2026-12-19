import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CRM · AGRODEVEC", template: "%s · CRM AGRODEVEC" },
  description: "Sistema interno de control comercial y marketing de AGRODEVEC.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
