import type { NextConfig } from "next";
import { fuenteVideo, origenCsp } from "./src/campanas/video-demo";

const dev = process.env.NODE_ENV !== "production";

/**
 * Medidores de campañas (lib/pixels.ts): sus dominios se abren en la CSP solo si hay identificadores.
 * Igual se cargan únicamente con el permiso de Marketing del aviso de cookies.
 */
const ID = /^\d{4,20}$/;
// Mismos valores por defecto que src/lib/pixels.ts (una variable vacía desactiva la red).
const linkedin = ID.test(process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID ?? "10368266");
const meta = ID.test(process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "2315244469256443");
const px = {
  script: [linkedin && "https://snap.licdn.com", meta && "https://connect.facebook.net"],
  img: [linkedin && "https://px.ads.linkedin.com", meta && "https://www.facebook.com"],
  connect: [linkedin && "https://px.ads.linkedin.com", meta && "https://www.facebook.com", meta && "https://connect.facebook.net"],
};
// Video de la demostración guiada (src/campanas/video-demo.ts): solo se abre el origen configurado.
const video = origenCsp(fuenteVideo(process.env.NEXT_PUBLIC_VIDEO_DEMO_URL ?? ""));
const extra = (list: (string | false | undefined)[]) => list.filter(Boolean).map((s) => ` ${s}`).join("");

/**
 * Landings de campañas (LinkedIn, Meta). Se publican en un subdominio propio y NO forman parte del sitio:
 * ninguna página se indexa (X-Robots-Tag en todo), no hay sitemap y el sitio principal no las enlaza.
 * Misma política de seguridad que el sitio; solo los píxeles (si se configuran) cargan de otros dominios.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}${extra(px.script)}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data:${extra(px.img)}`,
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws: wss:" : ""}${extra(px.connect)}`,
  video.frame ? `frame-src ${video.frame}` : "frame-src 'none'",
  `media-src 'self'${extra([video.media])}`,
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), browsing-topics=()" },
        ],
      },
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default nextConfig;
