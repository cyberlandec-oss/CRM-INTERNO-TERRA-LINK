import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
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
      { source: "/descargas/:path*", headers: [{ key: "Content-Type", value: "application/octet-stream" }, { key: "Content-Disposition", value: "attachment" }] },
    ];
  },
};

export default nextConfig;
