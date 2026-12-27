# MKT-18 — Landings de campañas pagadas (LinkedIn y Meta)

**Fecha:** 27-12-2026 · **Estado:** landing 1 (Checklist EUDR) construida y probada en local, **pendiente de aprobación** del propietario · **App:** `apps/landings`

## 1. Qué son y en qué se diferencian del sitio

| | Sitio (`apps/marketing`) | Landings (`apps/landings`) |
|---|---|---|
| Objetivo | Informar, educar, posicionar (blog, soluciones, recursos) | **Una sola acción**: convertir el clic del anuncio en lead |
| Navegación | Menú, pie con enlaces, blog | Sin menú ni enlaces al sitio (solo la política de privacidad) |
| Buscadores | Indexado (sitemap, SEO) | **No indexable**: `X-Robots-Tag: noindex` en todo, `robots.txt` bloquea a los buscadores (solo deja leer la vista previa a LinkedIn y Meta), sin sitemap |
| Dónde vive | Dominio principal | Subdominio propio (p. ej. `lp.<dominio>`), app y despliegue separados |
| Enlaces desde el sitio | — | **Ninguno**: solo se llega desde el anuncio |

## 2. Conexión con el CRM (WF-01)

Mismo canal firmado que el sitio (HMAC con `CRM_INGEST_SECRET`) y misma regla: **el lead entra al CRM cuando confirma su correo**.

1. Formulario de 8 campos (MKT-00 §5) en **dos pasos** (nombre, apellido, correo → empresa, cargo, tipo, mercado, trazabilidad) + consentimiento y opt-in.
2. `/api/lead` valida, comprueba el dominio del correo y envía al CRM `/api/ingest/pending` (tipo recurso, `origin: "landing"`).
3. El CRM manda el correo de confirmación con el enlace a **la propia landing** (`LANDINGS_URL/confirmar`), nunca al sitio. El dominio sale de la configuración del CRM, no del formulario.
4. Al confirmar: el CRM crea el contacto (correo verificado, scoring, cuenta, bienvenida, nurturing) y la landing entrega el PDF en la misma página.
5. Atribución: UTM del anuncio + página `lp:/<campaña>` en el primer y último toque. En el CRM se ve en la ficha (fuente, medio, campaña, contenido) y en los dashboards.

**Corrección incluida (afectaba también al sitio):** los UTM de los formularios llegaban serializados como texto y el CRM los descartaba; ningún contacto tenía campaña registrada. El CRM ahora acepta ambos formatos (`lib/engine/touch.ts`, prueba `tests/touch.test.ts`).

## 3. Landing 1 — Checklist EUDR (`/checklist-eudr`)

- **Imán:** Checklist de preparación EUDR (MKT-03), 32 puntos, 8 bloques. Contenido tomado del PDF; sin cifras de impacto ni testimonios.
- **Secciones:** titular + formulario sobre el pliegue · cifras (32 · 8 · 20 min) · por qué ahora (fechas EUDR) · **prueba rápida interactiva** (un punto real de cada bloque, Sí/Parcial/No, resultado en el navegador, no se guarda) · para quién y 3 pasos · preguntas frecuentes · cierre · aviso legal · botón fijo en celular.
- **Variante por red** (según `utm_source`): LinkedIn = tono profesional («Su comprador europeo le va a pedir pruebas. ¿Las tiene hoy?»); Meta (facebook/instagram) = directo y móvil («32 preguntas para saber si su cacao puede entrar a Europa»); sin UTM = versión general.

### URLs para los anuncios (MKT-02 §2)

| Anuncio | URL |
|---|---|
| LinkedIn (pagado) | `https://lp.<dominio>/checklist-eudr?utm_source=linkedin&utm_medium=pagado&utm_campaign=in_eudr_checklist_2027q1&utm_content={formato}_{variante}` |
| Facebook (pagado) | `…/checklist-eudr?utm_source=facebook&utm_medium=pagado&utm_campaign=in_eudr_checklist_2027q1&utm_content=…` |
| Instagram (pagado) | `…/checklist-eudr?utm_source=instagram&utm_medium=pagado&utm_campaign=in_eudr_checklist_2027q1&utm_content=…` |

## 4. Cómo crear la siguiente landing

1. Copiar la entrada `checklistEudr` en `apps/landings/src/campanas/index.ts`, cambiar `slug`, textos, variantes por red y recurso, y añadirla a `CAMPANAS`.
2. El diseño es común (`components/LandingView.tsx`); si una campaña necesita otra sección, se añade como bloque opcional del tipo `Campana`.
3. Probar con `scripts/qa-landing-checklist.ts` como modelo.

## 5. Ejecutar en local

```bash
npm run dev:landings        # http://localhost:3003/checklist-eudr (copia los PDF desde apps/marketing)
```
Variables de `apps/landings`: `CRM_URL`, `CRM_INGEST_SECRET`, `NEXT_PUBLIC_LANDINGS_URL`, `NEXT_PUBLIC_SITE_URL` (enlace de privacidad y demo). En el CRM: `LANDINGS_URL`.

## 6. Pruebas (27-12-2026)

`apps/crm/scripts/qa-landing-checklist.ts`: **28/28** sobre compilaciones de producción (CRM `next start` :3002, landings :3003). Cubre noindex, ausencia de enlaces al sitio, variantes LinkedIn y Meta, prueba rápida, validación por pasos, consentimiento, pendiente en el CRM sin contacto, reenvío con espera, confirmación en la landing, descarga del PDF, contacto creado y verificado, UTM y página de la landing en el CRM, eventos `FORM_SUBMITTED` y `CONTENT_DOWNLOADED`, celular y consola sin errores. CRM: vitest 81/81. Evidencia: `docs/marketing/evidencia/landing-checklist-2026-12-27/`.

## 7. Pendientes antes de lanzar

- **Aprobación** del diseño y los textos por el propietario.
- Dominio y subdominio de landings, TLS y SMTP real (mismo bloque de producción ya aplazado).
- **Píxeles de LinkedIn (Insight Tag) y Meta:** no instalados. Requieren aviso de cookies y consentimiento en la landing (MKT-15) y ampliar la CSP; se decide con el dominio y las cuentas publicitarias.
- Revisar fechas y clasificación de riesgo de Ecuador antes de lanzar (MKT-03 §5).
