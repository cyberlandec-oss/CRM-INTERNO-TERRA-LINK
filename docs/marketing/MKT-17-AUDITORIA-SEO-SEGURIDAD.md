# MKT-17 · Auditoría de SEO técnico y seguridad del sitio (27-12-2026)

Alcance: sitio público `apps/marketing` (Next.js 16, front y APIs), sus dependencias, y el artefacto de vista previa publicado en claude.ai. Se probó en local con un build de producción (`next build && next start`), un rastreador propio (`apps/marketing/scripts/auditoria-seo-seguridad.mjs`) y Chromium real. **No** se probó un servidor real: los puntos que dependen del hosting (TLS, DNS, proxy, firewall, Search Console) están en «Pendientes para producción».

Resultado del rastreador: **antes 34 correctos, 5 altos, 9 medios, 5 bajos → después 58/58 correctos** (evidencia en `evidencia/auditoria-seo-seguridad-2026-12-27/`). En la corrida de evidencia, `NEXT_PUBLIC_SITE_URL` vale `https://www.agrodevec.example`, un dominio de ejemplo: el definitivo aún no está decidido.

## 1. Seguridad

| # | Hallazgo | Riesgo | Corrección |
|---|---|---|---|
| S1 | **Next.js 16.3.1 con vulnerabilidad crítica** (ejecución remota de código en el optimizador de imágenes y en servidores Windows) y otras 5 vulnerabilidades en dependencias (`drizzle-orm` inyección SQL en identificadores, `nodemailer` inyección de comandos SMTP, `sharp`, `source-map-js`, `semver`) | Crítico | Next 16.5.3 (sitio y CRM), drizzle-orm 0.45.4, nodemailer 11.4.0, drizzle-kit 0.31.11 y `npm audit fix`: **0 vulnerabilidades**. CRM verificado después: typecheck, 76/76 unitarias, build, envío real con adjunto por nodemailer 11 y prueba de punta a punta 32/32. |
| S2 | Sin **Content-Security-Policy** | Alto | CSP estricta: todo desde el propio dominio; `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `connect-src 'self'`, `upgrade-insecure-requests`. Verificado en Chromium: 0 errores de consola; banner, rastreo con consentimiento y formularios funcionan. |
| S3 | Sin **HSTS** | Alto | `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, más `Cross-Origin-Opener-Policy` y una `Permissions-Policy` ampliada. |
| S4 | **CSRF / envíos desde otros sitios**: las APIs aceptaban POST de cualquier origen (se podían inventar consentimientos, visitas o reenvíos de confirmación desde otra página) | Alto | `src/lib/http/guard.ts`: se exige Origin propio (o `ALLOWED_ORIGINS`), solo `application/json`, cuerpo de hasta 16 KB (2 KB en las APIs pequeñas) y JSON-objeto. Aplicado a las 9 APIs, **antes** de cualquier respuesta. |
| S5 | **Límite de frecuencia evitable**: tomaba el primer valor de `X-Forwarded-For`, que cualquiera puede inventar | Alto | Se toma la IP que añadió el último proxy de confianza (`TRUSTED_PROXY_HOPS`, 1 por defecto). Probado: con IP inventada el límite igual se aplica (429). |
| S6 | `/api/preferences` y `/api/consent` sin límite de frecuencia | Medio | 10 y 30 solicitudes cada 10 min por IP. |
| S7 | Objetos libres del navegador (atribución UTM) pasaban sin límite al CRM | Medio | `smallRecord`: solo claves simples y textos cortos. |
| S8 | APIs sin `X-Robots-Tag` ni `Cache-Control` | Bajo | `noindex, nofollow` y `no-store` en `/api/*`. |
| S9 | Mensaje de WhatsApp con el dominio antiguo «agtech.ec» (sitio y artefacto) | Bajo (marca) | «…el formulario en el sitio de Terra Link». |

Verificado sin hallazgos:
- **Archivos sensibles:** `.env`, `.git`, `package.json`, fuentes y rutas con `../` no se sirven.
- **XSS:** no hay HTML inyectado desde datos y los JSON-LD se escapan; un parámetro con `<script>` en la URL no se refleja.
- **Errores:** sin trazas ni errores 500 ante JSON roto.
- **Cookies:** ninguna antes del consentimiento; las de visitante y contacto son `httpOnly`, `secure` en producción y `SameSite=Lax`.
- **Honeypot:** activo contra bots.
- **Enlaces externos:** `target=_blank` siempre con `noopener`.
- **Firma sitio → CRM:** HMAC-SHA256 con sello de tiempo de 5 min y comparación en tiempo constante.
- **Artefacto:** solo plantillas fijas en `innerHTML`, sin `eval`, sin peticiones de red y sin datos ni claves locales.

Decisión registrada: la CSP mantiene `'unsafe-inline'` en scripts porque Next lo necesita para las páginas estáticas. La alternativa, un nonce por solicitud, obligaría a renderizar cada página en el servidor y perder la caché. El riesgo queda contenido porque no hay HTML de terceros ni contenido del usuario renderizado sin escapar. Se puede revisar si en el futuro se agregan scripts de terceros.

## 2. SEO técnico

| # | Hallazgo | Corrección |
|---|---|---|
| E1 | Si faltaba `NEXT_PUBLIC_SITE_URL`, canonical, sitemap y Open Graph apuntaban a **agtech.ec** (dominio anterior) | Sin dominio definitivo https el sitio se publica como **vista previa no indexable**: `robots.txt` con `Disallow: /` y `noindex` en cada página. Probado en un build sin la variable. |
| E2 | El sitemap incluía `/soluciones/exportadores`, que redirige (308): URL sin 200, sin canonical, sin h1 | Sitemap solo con URLs canónicas que responden 200, prioridades por importancia comercial, `lastmod` real en los 24 artículos (sin inventar fechas en páginas fijas), sin borradores ni páginas personales. |
| E3 | **31 títulos de más de 65 caracteres** (Google los corta hacia los 60) | `src/lib/seo.ts`: «Título · AGRODEVEC» solo si cabe; títulos cortos para el buscador en 10 páginas y 14 artículos (`seoTitle`). El titular visible de cada artículo no cambia. |
| E4 | 15 descripciones de más de 160 caracteres | Descripciones de 70 a 160 caracteres (`seoDescription` en 9 artículos y 6 páginas). |
| E5 | **Sin imagen para compartir** (`og:image`) en las 43 páginas: LinkedIn, WhatsApp y X mostraban la tarjeta sin imagen | Imagen de marca de 1200×630 (JPEG de 54 KB) en todas las páginas, con tarjeta grande para X. |
| E6 | El Open Graph de 11 páginas perdía la URL, el nombre del sitio y el idioma (en Next, el openGraph de cada página reemplaza el del layout) | Metadatos completos por página desde una sola función (`pageMetadata`). |
| E7 | 12 páginas sin datos estructurados; artículos sin imagen ni logo del editor (Google no los muestra como resultado enriquecido); software sin oferta | `Organization` (con logo e identificador único) y `WebSite` en todo el sitio; `BlogPosting` con imagen y editor; `SoftwareApplication` con oferta desde USD 299/mes (precio publicado). |
| E8 | `robots.txt` sin `Host` y sin excluir `/preferencias` | Agregados. |

Verificado sin hallazgos:
- **Rastreo e indexación:** las 42 URLs del sitemap responden 200, son indexables y tienen canonical propio y absoluto.
- **Contenido:** un h1 por página, títulos y descripciones únicos, `lang="es-EC"`, imágenes con texto alternativo.
- **Enlaces y respuestas:** 0 enlaces internos rotos; 404 real con `noindex`; redirecciones permanentes de las URLs antiguas; la barra final redirige a la URL canónica.
- **Otros:** manifest web presente; la fuente se sirve desde el propio dominio, sin bloquear el render con recursos externos.

**Artefacto en claude.ai.** Es solo una vista previa y Google no lo indexará como el sitio real. Se republicó con:
- los títulos nuevos y la meta description de cada página;
- el título del artefacto acortado a «Terra Link: trazabilidad del cacao y EUDR · AGRODEVEC»;
- el mensaje de WhatsApp corregido;
- dos enlaces que llevaban a archivos fuera de la exportación (el conector `.mcpb` y `/preferencias`), redirigidos a páginas que sí existen.

Comprobación: 0 enlaces rotos y 0 errores de JavaScript; el menú móvil abre.

## 3. Pendientes para producción (no se pueden probar en local)

1. **Dominio definitivo** en `NEXT_PUBLIC_SITE_URL` (sitio) y `SITE_URL`/`CRM_URL` (CRM; hoy los ejemplos dicen agtech.ec). Decisión del propietario. Recomendación: usar la versión con www como canónica y redirigir con 301 la versión sin www.
2. **TLS** (certificado automático Let's Encrypt), redirección http→https en el proxy y luego registrar el dominio en hstspreload.org.
3. **Google Search Console y Bing Webmaster:** verificar el dominio por DNS, enviar `/sitemap.xml`, revisar la cobertura y los resultados enriquecidos de la home y de un artículo.
4. **Proxy inverso** delante de Next (Nginx o Caddy) con `TRUSTED_PROXY_HOPS=1`. Agregarle un límite de frecuencia propio y un WAF o Cloudflare: los límites actuales viven en memoria y no se comparten si hay más de una instancia.
5. **Firewall:** solo 80 y 443 abiertos. El CRM, en un subdominio aparte con su propio acceso, y Postgres no expuestos a internet.
6. **Medición:** Core Web Vitals reales (PageSpeed Insights o CrUX) una vez publicado. En local no son representativos.
7. Repetir `node scripts/auditoria-seo-seguridad.mjs https://<dominio> <carpeta>` contra el servidor real después del despliegue.

## 4. Cómo repetir

```bash
cd apps/marketing
NEXT_PUBLIC_SITE_URL=https://<dominio> npx next build && npx next start -p 3001
node scripts/auditoria-seo-seguridad.mjs http://localhost:3001 <carpeta-salida>
npm audit --omit=dev   # desde la raíz del monorepo
```
