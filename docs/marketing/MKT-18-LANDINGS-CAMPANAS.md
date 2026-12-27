# MKT-18 — Landings de campañas pagadas (LinkedIn y Meta)

**Fecha:** 27-12-2026 · **Estado:** v2 (27-12-2026): diseño más comercial común, aviso de cookies, píxeles de LinkedIn y Meta, landing 2 (Guía de trazabilidad). Probadas en local, **pendientes de aprobación** del propietario · **App:** `apps/landings`

## 1. Qué son y en qué se diferencian del sitio

| | Sitio (`apps/marketing`) | Landings (`apps/landings`) |
|---|---|---|
| Objetivo | Informar, educar, posicionar (blog, soluciones, recursos) | **Una sola acción**: convertir el clic del anuncio en lead |
| Navegación | Menú, pie con enlaces, blog | Sin menú ni enlaces al sitio (solo las políticas de privacidad y de cookies) |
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

## 3. Diseño común (v2, más comercial)

Una sola acción (el formulario) repetida en toda la página. Secciones, en orden:

1. **Barra de urgencia** con la cuenta real hasta la fecha del EUDR. Se calcula en el navegador: grandes y medianas desde el 30-12-2026; micro y pequeñas desde el 30-06-2027.
2. Barra superior fija con el logo y el botón de descarga.
3. Hero:
   - titular con remate en color;
   - **maqueta con las 3 primeras páginas reales del PDF** y el sello «GRATIS»;
   - tres cifras;
   - formulario sobre el pliegue con tres garantías: gratis, descarga al confirmar, sin llamadas de venta.
4. Cinta en movimiento con los temas que cubre.
5. **Lo que está en juego** (fondo oscuro):
   - checklist: las sanciones del art. 25 del Reglamento (UE) 2023/1115, con la fuente citada y presentadas como riesgo del comprador;
   - guía: los 4 errores frecuentes del propio PDF.
6. **Comparación «sin / con»**.
7. **Herramienta interactiva**:
   - checklist: prueba rápida de 8 puntos;
   - guía: reconstrucción animada de un embarque con el ejemplo ilustrativo del PDF.
8. **Qué recibe**, con las páginas interiores del PDF.
9. Cifras.
10. 3 pasos y preguntas frecuentes.
11. Cierre.
12. Pie con privacidad, cookies y «Preferencias de cookies».
13. Botón fijo en celular.
14. Aparición suave al desplazarse; se desactiva con «movimiento reducido».

**Reglas de contenido:** tono directo, pero solo con afirmaciones verificables. Sin testimonios, logos de clientes ni cifras de impacto. Todo lo que aparece sale del PDF o del reglamento citado.

Las portadas se generan del PDF con `pdftoppm -r 96` en `apps/landings/public/portadas/`.

## 4. Landings

### 4.1 Checklist EUDR (`/checklist-eudr`, `in_eudr_checklist_2027q1`)

Variantes del titular según la red:

| Red | Titular |
|---|---|
| LinkedIn | «Su comprador europeo le va a pedir pruebas. ¿Las tiene hoy?» |
| Meta | «32 preguntas para saber si su cacao puede entrar a Europa» |
| General | «Sin pruebas de origen, su cacao no entra a Europa.» |

### 4.2 Guía práctica de trazabilidad (`/guia-trazabilidad`, `in_trazabilidad_guia_2027q1`)

Variantes del titular según la red:

| Red | Titular |
|---|---|
| LinkedIn | «¿Puede reconstruir un embarque hasta sus parcelas en menos de un día?» |
| Meta | «Del saco de cacao al contenedor, sin perder el origen» |
| General | «Una sola entrega sin parcela compromete todo el lote.» (regla de la guía) |

Contenido tomado de la guía: 6 eslabones, errores frecuentes, 6 buenas prácticas de geolocalización, ejemplo de balance de masa (EXP-0142 → L-0418 → 3 entregas → 2 parcelas, marcado como ilustrativo) y el plan de 90 días.

### 4.3 URLs para los anuncios (MKT-02 §2)

`https://lp.<dominio>/<slug>?utm_source={linkedin|facebook|instagram}&utm_medium=pagado&utm_campaign=<campaña>&utm_content={formato}_{variante}`

## 5. Aviso de cookies y píxeles

**Aviso de cookies.** Es el mismo del sitio (MKT-15):
- misma clave `agrodevec.consent.v1`, mismos textos y botones;
- «Rechazar» tiene el mismo peso visual que «Aceptar»;
- la decisión se cuenta de forma anónima en el CRM (`/api/consent` → `/api/ingest/consent`);
- se reabre desde «Preferencias de cookies» en el pie.

Las landings no tienen analítica propia, así que la única categoría opcional es **Marketing**.

**Píxeles** (`lib/pixels.ts`, `components/Pixels.tsx`): Insight Tag de LinkedIn y píxel de Meta. Condiciones de carga:
- Se cargan **solo** si hay identificadores configurados, la persona acepta Marketing y el navegador no envía Global Privacy Control.
- Al revocar, la página se recarga sin ellos.
- Sin identificadores, la CSP no abre los dominios de LinkedIn ni de Meta. Con identificadores, abre solo esos dominios: `snap.licdn.com`, `px.ads.linkedin.com`, `connect.facebook.net`, `www.facebook.com`.

Eventos:

| Momento | Meta | LinkedIn |
|---|---|---|
| Carga | `PageView` | Insight Tag (vista) |
| Formulario enviado | `Lead` (con `eventID`) | conversión `NEXT_PUBLIC_LINKEDIN_CONVERSION_LEAD` |
| Correo confirmado y descarga | `CompleteRegistration` | conversión `NEXT_PUBLIC_LINKEDIN_CONVERSION_DOWNLOAD` |

**No se envían nombre ni correo** a LinkedIn ni a Meta.

La política de cookies del sitio (`/cookies`, fila Marketing) se actualizó para describir estos píxeles. **Pendiente: revisión legal** antes de activarlos.

## 6. Cómo crear la siguiente landing

1. Copiar la entrada `checklistEudr` en `apps/landings/src/campanas/index.ts`, cambiar `slug`, textos, variantes por red y recurso, y añadirla a `CAMPANAS`.
2. El diseño es común (`components/LandingView.tsx`); si una campaña necesita otra sección, se añade como bloque opcional del tipo `Campana`.
3. Añadir el caso a `apps/crm/scripts/qa-landings.ts` y su portada en `public/portadas/`.

## 7. Ejecutar en local

```bash
npm run dev:landings        # http://localhost:3003/checklist-eudr (copia los PDF desde apps/marketing)
```
Variables de `apps/landings`:
- `CRM_URL`, `CRM_INGEST_SECRET`;
- `NEXT_PUBLIC_LANDINGS_URL`;
- `NEXT_PUBLIC_SITE_URL` (enlaces de privacidad, cookies y demo);
- opcionales: `NEXT_PUBLIC_LINKEDIN_PARTNER_ID`, `NEXT_PUBLIC_LINKEDIN_CONVERSION_LEAD`, `NEXT_PUBLIC_LINKEDIN_CONVERSION_DOWNLOAD`, `NEXT_PUBLIC_META_PIXEL_ID`.

En el CRM: `LANDINGS_URL`.

## 8. Pruebas (27-12-2026)

**v2: `apps/crm/scripts/qa-landings.ts`, 62/62.** Se ejecutó sobre compilaciones de producción, con identificadores de píxel de prueba; LinkedIn y Meta se simulan en el navegador.

Por landing cubre:
- noindex;
- sin enlaces al sitio;
- variante por red;
- barra de urgencia;
- maqueta del PDF;
- herramienta interactiva;
- formulario por pasos;
- pendiente en el CRM sin contacto;
- reenvío con espera;
- confirmación en la landing y PDF;
- contacto verificado con UTM y página;
- eventos `FORM_SUBMITTED` y `CONTENT_DOWNLOADED`;
- `PageView`, `Lead` y `CompleteRegistration`.

Además:
- sin píxeles antes de decidir y al rechazar;
- la decisión se recuerda;
- preferencias;
- revocación con recarga;
- GPC;
- CSP;
- celular con botón fijo;
- consola sin errores.

Otras comprobaciones:
- CRM: vitest 81/81;
- `npm run typecheck` en todo el monorepo;
- compilación de las landings sin variables (como el CI): la CSP no abre dominios externos.

Evidencia: `docs/marketing/evidencia/landings-v2-2026-12-27/`. La v1 está en `landing-checklist-2026-12-27/`.

**PDF:** se quitó el dominio anterior (`agtech.ec`) que seguía impreso en la última página de los dos PDF. Ahora se indica solo WhatsApp hasta tener dominio. Ambos PDF se regeneraron con el mismo formato y número de páginas.

## 9. Pendientes antes de lanzar

- **Aprobación** del diseño y los textos por el propietario.
- Dominio y subdominio de landings, TLS y SMTP real (mismo bloque de producción ya aplazado).
- **Píxeles:** instalados y probados con identificadores ficticios. Falta:
  - cargar los identificadores reales de las cuentas publicitarias (Insight Tag, conversiones de LinkedIn, píxel de Meta);
  - verificar el dominio en Meta Business;
  - revisión legal de la política de cookies.
- Revisar fechas, sanciones y clasificación de riesgo de Ecuador antes de lanzar (MKT-03 §5). La barra de urgencia cambia sola de texto al pasar cada fecha.
- Tercera landing recomendada: **demo / retargeting**, para quien ya descargó un recurso.
