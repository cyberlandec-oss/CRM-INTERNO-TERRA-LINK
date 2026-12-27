import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CRM · AGRODEVEC", template: "%s · CRM AGRODEVEC" },
  description: "Sistema interno de control comercial y marketing de AGRODEVEC.",
  robots: { index: false, follow: false },
  // Iconos oficiales de Terra Link (paquete de logo de la plataforma).
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/favicon-circulo-verde-16x16.png", sizes: "16x16", type: "image/png" }, { url: "/favicon-circulo-verde-32x32.png", sizes: "32x32", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon-180x180.png", sizes: "180x180" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
