import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

/**
 * Cabeceras de seguridad (auditoría 2026-12-27).
 * CSP: el sitio no carga nada de otros dominios (fuente Inter autoalojada, sin analítica de terceros); los enlaces a
 * WhatsApp, redes y fuentes oficiales son navegación, no recursos. 'unsafe-inline' en scripts lo exige Next para sus
 * scripts de arranque en páginas estáticas (un nonce obligaría a renderizar cada página en el servidor); el riesgo se
 * contiene porque React escapa todo el contenido y los JSON-LD se serializan escapando «<».
 * HSTS: solo surte efecto en https; preload se pide al registrar el dominio definitivo (hstspreload.org).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws: wss:" : ""}`,
  "media-src 'self'",
  "frame-src 'none'",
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
