import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/marketing/Header";
import { Footer } from "@/components/marketing/Footer";
import { ConsentBanner } from "@/components/marketing/ConsentBanner";
import { RouteTracker } from "@/components/marketing/PageTracker";
import { WhatsAppFloat } from "@/components/marketing/WhatsAppFloat";
import { ScrollAssist } from "@/components/marketing/ScrollAssist";
import { site } from "@/content/marketing/site";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/sections.css";

// Inter (SIL OFL 1.1) autoalojada: el build no depende de red externa. Licencia en ./fonts/OFL-Inter.txt
const inter = localFont({
  src: "./fonts/InterVariable-latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
  fallback: ["system-ui", "Noto Sans", "Arial", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "AG TECH EC", template: "%s · AG TECH EC" },
  description: "AG TECH EC, agro fintech ecuatoriana: tecnología de vanguardia para el sector agrícola. Terra Link, trazabilidad del cacao de la finca al comprador europeo.",
  applicationName: "AG TECH EC",
  openGraph: { type: "website", locale: "es_EC", siteName: "AG TECH EC" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#173D35",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-EC" className={inter.variable} data-scroll-behavior="smooth">
      <body>
        <RouteTracker />
        <Header />
        <main id="contenido" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <ScrollAssist />
        <WhatsAppFloat />
        <ConsentBanner />
      </body>
    </html>
  );
}
