# Auditoría SEO técnico y seguridad · http://localhost:3001

Fecha: 2026-12-27T04:21:27.679Z · 43 páginas del sitemap

Resultado: **34 correctos**, 5 altos, 9 medios, 5 bajos

| Área | Severidad | Comprobación | Detalle |
|---|---|---|---|
| SEO | ALTA | todas las páginas del sitemap responden 200 | 1: /soluciones/exportadores |
| SEO | ALTA | canonical propio y absoluto en cada página | 1: /soluciones/exportadores |
| Seguridad | ALTA | cabecera content-security-policy | falta |
| Seguridad | ALTA | cabecera strict-transport-security | falta |
| Seguridad | ALTA | APIs rechazan envíos desde otros sitios (CSRF) | /api/track 204, /api/verify/confirm 503, /api/verify/resend 503, /api/verify/status 503 |
| SEO | MEDIA | title entre 30 y 65 caracteres | 31: /, /plataforma, /eudr, /integraciones, /nosotros, /contacto, /soluciones/exportadores, /soluciones/cooperativas… |
| SEO | MEDIA | meta description entre 70 y 160 caracteres | 15: /, /plataforma, /integraciones, /nosotros, /soluciones/exportadores, /blog/eudr-fechas-vigentes, /blog/sistema-guia-agrocalidad-eudr, /blog/trazabilidad-de-extremo-a-extremo… |
| SEO | MEDIA | un solo h1 por página | 1: /soluciones/exportadores |
| SEO | MEDIA | og:title y og:description | 1: /soluciones/exportadores |
| SEO | MEDIA | og:image para compartir en redes y WhatsApp | 43: /, /demo, /diagnostico, /plataforma, /eudr, /integraciones, /nosotros, /contacto… |
| SEO | MEDIA | idioma del documento | es-EC |
| Seguridad | MEDIA | APIs solo aceptan JSON | /api/track 204, /api/verify/confirm 503, /api/verify/resend 503, /api/verify/status 503 |
| Seguridad | MEDIA | APIs rechazan cuerpos grandes | /api/track 204, /api/verify/confirm 503, /api/verify/resend 503, /api/verify/status 503 |
| Seguridad | MEDIA | JSON roto no devuelve trazas ni error 500 | /api/verify/confirm 503, /api/verify/resend 503, /api/verify/status 503 |
| SEO | BAJA | sitemap con fecha de última modificación (lastmod) |  |
| SEO | BAJA | og:url | 11: /demo, /diagnostico, /contacto, /recursos, /soluciones, /soluciones/exportadores, /blog, /precios… |
| SEO | BAJA | twitter:card | 1: /soluciones/exportadores |
| SEO | BAJA | datos estructurados (JSON-LD) presentes | 12: /demo, /diagnostico, /contacto, /recursos, /soluciones, /soluciones/exportadores, /recursos/checklist-eudr, /recursos/guia-trazabilidad… |
| Seguridad | BAJA | cabecera cross-origin-opener-policy | falta |
| SEO | ✔ OK | robots.txt responde | 200 |
| SEO | ✔ OK | robots.txt declara el sitemap | Sitemap: https://www.agrodevec.example/sitemap.xml |
| SEO | ✔ OK | sitemap.xml con URLs | 43 URLs |
| SEO | ✔ OK | URLs del sitemap en https y dominio definitivo | https://www.agrodevec.example |
| SEO | ✔ OK | titles únicos | 43 páginas |
| SEO | ✔ OK | descriptions únicas | 43 páginas |
| SEO | ✔ OK | páginas del sitemap indexables (sin noindex) | 43 páginas |
| SEO | ✔ OK | imágenes con texto alternativo | 43 páginas |
| SEO | ✔ OK | JSON-LD válido | 43 páginas |
| SEO | ✔ OK | enlaces internos sin errores | 53 enlaces |
| SEO | ✔ OK | página inexistente devuelve 404 real | 404 |
| SEO | ✔ OK | la página 404 no se indexa |  |
| SEO | ✔ OK | redirección permanente de URL antigua | 308 → /soluciones |
| SEO | ✔ OK | barra final redirige a la URL canónica | 308 |
| SEO | ✔ OK | manifest web | 200 |
| Seguridad | ✔ OK | cabecera x-content-type-options | nosniff |
| Seguridad | ✔ OK | cabecera x-frame-options | DENY |
| Seguridad | ✔ OK | cabecera referrer-policy | strict-origin-when-cross-origin |
| Seguridad | ✔ OK | cabecera permissions-policy | camera=(), microphone=(), geolocation=() |
| Seguridad | ✔ OK | no revela tecnología (X-Powered-By) |  |
| Seguridad | ✔ OK | sin cookies antes del consentimiento |  |
| Seguridad | ✔ OK | ruta sensible /.env no expone contenido | 404 |
| Seguridad | ✔ OK | ruta sensible /.env.local no expone contenido | 404 |
| Seguridad | ✔ OK | ruta sensible /.git/config no expone contenido | 404 |
| Seguridad | ✔ OK | ruta sensible /package.json no expone contenido | 404 |
| Seguridad | ✔ OK | ruta sensible /next.config.ts no expone contenido | 404 |
| Seguridad | ✔ OK | ruta sensible /src/app/layout.tsx no expone contenido | 404 |
| Seguridad | ✔ OK | ruta sensible /_next/../.env no expone contenido | 404 |
| Seguridad | ✔ OK | ruta sensible /api/../../.env no expone contenido | 404 |
| Seguridad | ✔ OK | ruta sensible /server.js no expone contenido | 404 |
| Seguridad | ✔ OK | APIs solo aceptan POST | 405 |
| Seguridad | ✔ OK | el límite de frecuencia no se salta inventando la IP (X-Forwarded-For) | último estado 429 |
| Seguridad | ✔ OK | honeypot contra bots en formularios | 202 |
| Seguridad | ✔ OK | parámetros de la URL no se reflejan sin escapar (XSS) |  |