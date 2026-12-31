import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

/**
 * Medidores de campañas (src/lib/pixels/pixels.ts): la CSP abre solo los dominios de las redes con identificador.
 * Mismos valores por defecto que pixels.ts; una variable vacía desactiva la red.
 */
const ID = /^\d{4,20}$/;
const linkedin = ID.test(process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID ?? "10368266");
const meta = ID.test(process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "2315244469256443");
const px = {
  script: [linkedin && "https://snap.licdn.com", meta && "https://connect.facebook.net"],
  img: [linkedin && "https://px.ads.linkedin.com", meta && "https://www.facebook.com"],
  connect: [linkedin && "https://px.ads.linkedin.com", meta && "https://www.facebook.com", meta && "https://connect.facebook.net"],
};
const extra = (list: (string | false)[]) => list.filter(Boolean).map((s) => ` ${s}`).join("");

/**
 * Cabeceras de seguridad (auditoría 2026-12-27).
 * CSP: el sitio no carga nada de otros dominios salvo el video de la demostración (youtube-nocookie, en frame-src); los enlaces a
 * WhatsApp, redes y fuentes oficiales son navegación, no recursos. 'unsafe-inline' en scripts lo exige Next para sus
 * scripts de arranque en páginas estáticas (un nonce obligaría a renderizar cada página en el servidor); el riesgo se
 * contiene porque React escapa todo el contenido y los JSON-LD se serializan escapando «<».
 * HSTS: solo surte efecto en https; preload se pide al registrar el dominio definitivo (hstspreload.org).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}${extra(px.script)}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${extra(px.img)}`,
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws: wss:" : ""}${extra(px.connect)}`,
  "media-src 'self'",
  // Solo el video de la demostración guiada (src/content/marketing/video-demo.ts), en la confirmación de la demo.
  "frame-src https://www.youtube-nocookie.com",
  "worker-src 'self'",
  "manifest-src 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/soluciones/exportadores", destination: "/soluciones", permanent: true },
      // Cambio de marca a AGRODEVEC: los enlaces ya enviados por correo siguen funcionando
      { source: "/recursos/archivos/checklist-preparacion-eudr-agtech-ec.pdf", destination: "/recursos/archivos/checklist-preparacion-eudr-agrodevec.pdf", permanent: true },
      { source: "/recursos/archivos/guia-practica-trazabilidad-agtech-ec.pdf", destination: "/recursos/archivos/guia-practica-trazabilidad-agrodevec.pdf", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Las APIs nunca se indexan ni se guardan en caché intermedia.
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] },
      { source: "/descargas/:path*", headers: [{ key: "Content-Type", value: "application/octet-stream" }, { key: "Content-Disposition", value: "attachment" }] },
    ];
  },
};

export default nextConfig;
