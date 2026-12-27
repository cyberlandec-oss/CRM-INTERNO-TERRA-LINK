import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/marketing/Header";
import { Footer } from "@/components/marketing/Footer";
import { ConsentBanner } from "@/components/marketing/ConsentBanner";
import { RouteTracker } from "@/components/marketing/PageTracker";
import { WhatsAppFloat } from "@/components/marketing/WhatsAppFloat";
import { Pixels } from "@/components/marketing/Pixels";
import { ScrollAssist } from "@/components/marketing/ScrollAssist";
import { site } from "@/content/marketing/site";
import { indexable, jsonLdHtml, OG_IMAGE, ORG_ID, orgLogo } from "@/lib/seo";
import { OFFICE } from "@/lib/contact/office";
import { SOCIAL } from "@/lib/contact/social";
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
  title: { default: "AGRODEVEC", template: "%s · AGRODEVEC" },
  description: "AGRODEVEC, agro fintech ecuatoriana: tecnología de vanguardia para el sector agrícola. Terra Link, trazabilidad del cacao de la finca al comprador europeo.",
  applicationName: "AGRODEVEC",
  openGraph: { type: "website", locale: "es_EC", siteName: "AGRODEVEC", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
  // Sin dominio definitivo (vista previa): noindex en todas las páginas.
  robots: indexable ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } } : { index: false, follow: false },
  formatDetection: { telephone: false, email: false, address: false },
  // Iconos oficiales de Terra Link (paquete de logo de la plataforma): pestaña, favoritos, iOS, Android y Windows.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-circulo-verde-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-circulo-verde-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon-180x180.png", sizes: "180x180" }],
  },
  manifest: "/site.webmanifest",
  other: { "msapplication-TileColor": "#173D35", "msapplication-TileImage": "/mstile-150x150.png" },
};

export const viewport: Viewport = {
  themeColor: "#173D35",
  width: "device-width",
  initialScale: 1,
};

/** Datos estructurados del sitio en todas las páginas: la organización y el sitio web. */
const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": ORG_ID,
      name: site.name,
      url: site.url,
      logo: orgLogo,
      description: "Agro fintech ecuatoriana: tecnología para el sector agrícola. Terra Link, trazabilidad del cacao de la finca al comprador europeo.",
      areaServed: "EC",
      sameAs: SOCIAL.map((s) => s.href),
      telephone: OFFICE.phoneE164,
      address: { "@type": "PostalAddress", streetAddress: OFFICE.street, addressLocality: OFFICE.city, addressRegion: OFFICE.region, addressCountry: OFFICE.countryCode },
      contactPoint: { "@type": "ContactPoint", telephone: OFFICE.phoneE164, contactType: "sales", areaServed: "EC", availableLanguage: ["es"] },
    },
    { "@type": "WebSite", "@id": `${site.url}/#sitio`, name: site.name, url: site.url, inLanguage: "es-EC", publisher: { "@id": ORG_ID } },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-EC" className={inter.variable} data-scroll-behavior="smooth">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(siteJsonLd)} />
        <RouteTracker />
        <Header />
        <main id="contenido" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <ScrollAssist />
        <WhatsAppFloat />
        <ConsentBanner />
        <Pixels />
      </body>
    </html>
  );
}
