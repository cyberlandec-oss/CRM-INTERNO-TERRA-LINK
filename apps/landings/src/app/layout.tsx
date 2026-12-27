import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ConsentBanner } from "@/components/ConsentBanner";
import { Pixels } from "@/components/Pixels";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import "./landing.css";

const inter = localFont({ src: "./fonts/InterVariable-latin.woff2", variable: "--font-inter", display: "swap", weight: "100 900" });

/** Ninguna landing se indexa: viven solo para el tráfico de las campañas (también X-Robots-Tag en next.config). */
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_LANDINGS_URL ?? "http://localhost:3003"),
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  icons: { icon: [{ url: "/favicon.ico" }, { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" }] },
};

export const viewport: Viewport = { themeColor: "#173d35", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={inter.variable}>
      <body>
        {children}
        <ConsentBanner cookiesUrl={process.env.NEXT_PUBLIC_SITE_URL ? `${process.env.NEXT_PUBLIC_SITE_URL}/cookies` : ""} />
        <WhatsAppFloat />
        <Pixels />
      </body>
    </html>
  );
}
