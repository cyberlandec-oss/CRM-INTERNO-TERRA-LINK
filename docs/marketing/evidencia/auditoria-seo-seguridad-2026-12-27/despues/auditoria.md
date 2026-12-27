# Auditoría SEO técnico y seguridad · http://localhost:3001

Fecha: 2026-12-27T04:28:26.962Z · 42 páginas del sitemap

Resultado: **58 correctos**, 0 altos, 0 medios, 0 bajos

| Área | Severidad | Comprobación | Detalle |
|---|---|---|---|
| SEO | ✔ OK | robots.txt responde | 200 |
| SEO | ✔ OK | robots.txt declara el sitemap | Sitemap: https://www.agrodevec.example/sitemap.xml |
| SEO | ✔ OK | sitemap.xml con URLs | 42 URLs |
| SEO | ✔ OK | sitemap con fecha de última modificación (lastmod) |  |
| SEO | ✔ OK | URLs del sitemap en https y dominio definitivo | https://www.agrodevec.example |
| SEO | ✔ OK | todas las páginas del sitemap responden 200 | 42 páginas |
| SEO | ✔ OK | title entre 30 y 65 caracteres | 42 páginas |
| SEO | ✔ OK | meta description entre 70 y 160 caracteres | 42 páginas |
| SEO | ✔ OK | la marca no se repite en el title | 42 páginas |
| SEO | ✔ OK | titles únicos | 42 páginas |
| SEO | ✔ OK | descriptions únicas | 42 páginas |
| SEO | ✔ OK | canonical propio y absoluto en cada página | 42 páginas |
| SEO | ✔ OK | un solo h1 por página | 42 páginas |
| SEO | ✔ OK | páginas del sitemap indexables (sin noindex) | 42 páginas |
| SEO | ✔ OK | og:title y og:description | 42 páginas |
| SEO | ✔ OK | og:image para compartir en redes y WhatsApp | 42 páginas |
| SEO | ✔ OK | og:url | 42 páginas |
| SEO | ✔ OK | twitter:card | 42 páginas |
| SEO | ✔ OK | imágenes con texto alternativo | 42 páginas |
| SEO | ✔ OK | JSON-LD válido | 42 páginas |
| SEO | ✔ OK | datos estructurados (JSON-LD) presentes | 42 páginas |
| SEO | ✔ OK | idioma del documento | es-EC |
| SEO | ✔ OK | enlaces internos sin errores | 53 enlaces |
| SEO | ✔ OK | página inexistente devuelve 404 real | 404 |
| SEO | ✔ OK | la página 404 no se indexa |  |
| SEO | ✔ OK | redirección permanente de URL antigua | 308 → /soluciones |
| SEO | ✔ OK | barra final redirige a la URL canónica | 308 |
| SEO | ✔ OK | manifest web | 200 |
| Seguridad | ✔ OK | cabecera content-security-policy | default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; media-src 'self'; frame-src 'none'; worker-src 'self'; manifest-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'self'; object-sr |
| Seguridad | ✔ OK | cabecera strict-transport-security | max-age=63072000; includeSubDomains; preload |
| Seguridad | ✔ OK | cabecera x-content-type-options | nosniff |
| Seguridad | ✔ OK | cabecera x-frame-options | DENY |
| Seguridad | ✔ OK | cabecera referrer-policy | strict-origin-when-cross-origin |
| Seguridad | ✔ OK | cabecera permissions-policy | camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=(), browsing-topics=() |
| Seguridad | ✔ OK | cabecera cross-origin-opener-policy | same-origin |
| Seguridad | ✔ OK | CSP impide incrustar el sitio en otro (clickjacking) |  |
| Seguridad | ✔ OK | CSP bloquea plugins y cambio de base |  |
| Seguridad | ✔ OK | CSP limita a dónde se envían formularios |  |
| Seguridad | ✔ OK | CSP impide enviar datos a otros dominios |  |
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
| Seguridad | ✔ OK | APIs rechazan envíos desde otros sitios (CSRF) | 9 APIs → 403 |
| Seguridad | ✔ OK | APIs solo aceptan JSON | 415 |
| Seguridad | ✔ OK | APIs rechazan cuerpos grandes | 413 |
| Seguridad | ✔ OK | APIs solo aceptan POST | 405 |
| Seguridad | ✔ OK | JSON roto no devuelve trazas ni error 500 | 400 sin trazas |
| Seguridad | ✔ OK | el límite de frecuencia no se salta inventando la IP (X-Forwarded-For) | último estado 429 |
| Seguridad | ✔ OK | honeypot contra bots en formularios | 202 |
| Seguridad | ✔ OK | parámetros de la URL no se reflejan sin escapar (XSS) |  |