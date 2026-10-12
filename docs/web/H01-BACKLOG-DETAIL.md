# H01-BACKLOG-DETAIL — Home AG TECH EC

**Fase:** Marketing Web / Funnel V1
**Documento padre:** H01 — Home AG TECH EC
**Estado:** Borrador para validación
**Ruta:** `/`
**Siguiente documento:** H01-WIREFRAME

---

## 0. Convenciones

| Prefijo | Significado |
|---|---|
| `H01-USxx` | Historia de usuario (del documento H01) |
| `H01-Txxx` | Tarea técnica ejecutable (1 tarea ≈ 1 PR pequeño) |
| `H01-NFRxx` | Requerimiento no funcional convertido en tarea |
| `H01-DEC-xx` | Decisión pendiente que bloquea o condiciona tareas |

**Estimación:** XS (<2h) · S (½ día) · M (1 día) · L (2–3 días).
**Regla de PR:** cada tarea debe poder revisarse de forma aislada y no romper la build.
**Regla de contenido:** ningún texto comercial vive hardcodeado en componentes; vive en `content/marketing/home.ts` (ver H01-T003).

---

## 1. Decisiones pendientes (bloqueantes)

Deben resolverse antes o durante el Sprint 0. Mientras no se resuelvan, se aplica el supuesto indicado.

| ID | Decisión | Supuesto provisional | Bloquea |
|---|---|---|---|
| H01-DEC-01 | ¿La web de marketing vive en el mismo repo/app que Terra Link o en una app separada? | ✅ **Aprobada (2026-10-04):** `apps/marketing` en el monorepo (ver H01-REPO-AUDIT §3) | T001 |
| H01-DEC-02 | Proveedor de analítica (GA4, PostHog, Plausible, propio) | Capa de abstracción `track()` con adaptador intercambiable; proveedor inicial: consola/no-op | T020–T024 |
| H01-DEC-03 | CRM destino (HubSpot, Pipedrive, propio) | Fuera de alcance de H01; solo se definen señales de scoring | T025 |
| H01-DEC-04 | ¿Existen `/demo` y `/diagnostico` al lanzar H01? | Se crean como páginas mínimas con formulario stub o “próximamente” + captura de email | T030, T031 |
| H01-DEC-05 | Páginas destino aún inexistentes (`/plataforma`, `/soluciones/*`, `/eudr`, `/recursos/*`, `/nosotros`, `/contacto`, `/integraciones`) | Placeholder con H1, resumen y CTA a demo/diagnóstico (nunca 404) | T032 |
| H01-DEC-06 | Librería de estilos (Tailwind, CSS Modules, design system existente de Terra Link) | Reutilizar lo que ya use Terra Link; si no hay, Tailwind | T002 |
| H01-DEC-07 | Integraciones verificables hoy (API pública, exportaciones, webhooks) | Solo se comunica “API e interoperabilidad” sin logos | T016 |
| H01-DEC-08 | Banner de consentimiento: propio o CMP externo | Propio, simple, con categorías `necessary` / `analytics` / `marketing` | NFR06 |

---

## 2. Sprint 0 — Fundaciones

### H01-T001 — Inspección del repositorio real · S
Antes de crear carpetas: documentar estructura actual, versión de Next.js, router (App/Pages), estilos, linting, testing, despliegue.
**Entregable:** `docs/web/REPO-AUDIT.md` + ajuste de la estructura objetivo del H01 §7.

> **Given** el repositorio de Terra Link
> **When** se ejecuta la auditoría
> **Then** existe un documento que indica qué estructura de H01 §7 se reutiliza, cuál se adapta y cuál se crea

### H01-T002 — Scaffold de la app de marketing · S
Crear (o adaptar) `web/` con layout raíz, fuentes, tokens de color, tipografía y espaciado.
> **Given** el proyecto clonado **When** se ejecuta `npm run dev` y `npm run build` **Then** ambos terminan sin errores y `/` renderiza un layout vacío con header y footer placeholder

### H01-T003 — Modelo de contenido tipado · M
`content/marketing/home.ts` con tipos en `lib/marketing/types.ts`:

```ts
type Cta = { id: string; label: string; href: string; variant: 'primary' | 'secondary' | 'link'; event: AnalyticsEventName };
type Card = { id: string; title: string; description: string; icon: IconName; href?: string; analyticsEvent?: AnalyticsEventName };
type Segment = { id: 'exportadores' | 'cooperativas' | 'compradores' | 'enterprise'; label: string; pitch: string; bullets: string[]; cta: Cta };
type HomeContent = { hero: …; problems: Card[]; solutionFlow: FlowStep[]; howItWorks: Step[]; capabilities: Card[]; segments: Segment[]; traceability: …; eudr: …; integrations: …; resources: Card[]; finalCta: … };
```

> **Given** que un editor cambia un texto en `home.ts` **When** se compila **Then** la Home refleja el cambio sin tocar componentes, y TypeScript falla si falta un campo obligatorio
Cubre **H01-US15**.

### H01-T004 — Componentes UI base · M
`Button`/`CtaLink` (con tracking integrado), `Section` (con `id` y `aria-labelledby`), `Card`, `Container`, `Icon`.
> **Given** un `CtaLink` **When** se renderiza **Then** es un `<a>` semántico (no `<div onClick>`), tiene focus visible y dispara su evento al hacer clic o Enter

---

## 3. Historias → tareas y criterios

### H01-US01 — Comprender la oferta en la primera pantalla · P0

**Tareas**
- **H01-T005 — Hero** (S): H1 único, subtítulo, 2 CTAs, visual de soporte.
- **H01-T006 — Visual del hero** (S): ilustración/diagrama ligero (SVG preferido), sin carrusel.

**Criterios**
> **Given** un visitante en desktop 1366×768 o móvil 390×844
> **When** carga `/`
> **Then** ve sin hacer scroll: H1, subtítulo y ambos CTAs

> **Given** la Home renderizada **When** se inspecciona el DOM **Then** existe exactamente un `<h1>` y contiene la propuesta de valor

> **Given** el copy del hero **When** se revisa **Then** no contiene “garantiza”, “certifica”, “cumplimiento asegurado” ni equivalentes (ver T040)

---

### H01-US02 — Acceder al diagnóstico · P0

**Tareas**
- **H01-T030 — Ruta `/diagnostico` mínima** (S, depende de DEC-04).
- **H01-T026 — Propagación de UTMs en enlaces internos** (ver US12).

**Criterios**
> **Given** un visitante en la Home **When** hace clic en “Evaluar mi trazabilidad” (hero, S09 o S12)
> **Then** navega a `/diagnostico`, se emite `DIAGNOSIS_CTA_CLICKED` con `section` y `cta_id` distintos según el origen, y los UTM originales se conservan

> **Given** `/diagnostico` **When** se carga **Then** responde 200 y muestra un formulario o una captura de interés funcional

---

### H01-US03 — Solicitar una demo · P0

**Tareas**
- **H01-T031 — Ruta `/demo` con formulario** (M): nombre, empresa, email corporativo, país, tipo de organización (segmento), mensaje opcional, consentimiento.
- **H01-T033 — Endpoint server-side de formulario** (M): validación (zod o equivalente), honeypot + rate limit, respuesta tipada, sin secretos en cliente.

**Criterios**
> **Given** el header, hero o conversión final **When** se hace clic en “Solicitar demo / Solicitar una demostración” **Then** se navega a `/demo` y se emite `DEMO_CTA_CLICKED`

> **Given** un formulario válido **When** se envía **Then** el servidor responde 2xx, el usuario ve confirmación y el lead se persiste con `source_page`, `source_section`, `cta_id` y UTMs

> **Given** un formulario inválido o un bot que rellena el honeypot **When** se envía **Then** el servidor rechaza (4xx) sin persistir y el usuario ve errores accesibles asociados a cada campo

> **Given** el bundle de cliente **When** se inspecciona **Then** no contiene claves de CRM ni de analítica privadas

---

### H01-US04 / US05 / US06 — Identificar solución por tipo de organización · P0

**Tareas**
- **H01-T011 — `AudienceSolutions`** (M): tabs accesibles (patrón WAI-ARIA Tabs) en desktop; acordeón o lista apilada en móvil.
- **H01-T012 — Contenido por segmento** (S): 4 segmentos con pitch, 3 bullets y CTA.

| Segmento | Foco del mensaje | Destino |
|---|---|---|
| Exportadores y procesadores (US04) | Lotes trazables hasta origen, etapas de procesamiento, expedientes | `/soluciones/exportadores` |
| Acopiadores, cooperativas y asociaciones (US05) | Recepción, productores y parcelas georreferenciadas, conformación de lotes | `/soluciones/cooperativas` |
| Compradores internacionales (US06) | Expedientes de origen y evidencia recibidos del proveedor | `/soluciones/compradores` |
| Empresas multinacionales (US14) | API documentada, aislamiento de datos, auditoría y exportación | `/soluciones/enterprise` |

Segmentos actualizados según DEC-11 (brand book §08).

**Criterios**
> **Given** la sección S07 **When** el usuario selecciona un segmento con ratón, teclado (flechas/Tab) o toque **Then** el contenido cambia, se emite `SOLUTION_SELECTED` con `segment_id`, y el foco es gestionado correctamente

> **Given** un segmento seleccionado **When** se pulsa su CTA **Then** se navega a `/soluciones/{segment_id}` (placeholder si aún no existe, nunca 404)

> **Given** JavaScript deshabilitado **When** se carga la Home **Then** los 4 segmentos son visibles y enlazables (degradación elegante)

---

### H01-US07 — Comprender la trazabilidad E2E · P0

**Tareas**
- **H01-T008 — `SolutionOverview`** (S): flujo Productor → … → Exportación (S04).
- **H01-T009 — `HowItWorks`** (S): 4 etapas + CTA “Explorar plataforma” (`PLATFORM_EXPLORED`).
- **H01-T013 — `TraceabilityFlow`** (M): diagrama de 6 nodos con conmutador Backward / Forward.
- **H01-T014 — Validación con modelo Terra Link** (S): revisar que cada nodo corresponde a una entidad real del sistema.

**Criterios**
> **Given** la sección S08 **When** el usuario activa “Backward” **Then** el diagrama resalta la ruta Exportación → Productor y muestra una frase explicativa; con “Forward” resalta Productor → Exportación

> **Given** el diagrama **When** se lee con lector de pantalla **Then** existe una alternativa textual (lista ordenada) con los 6 pasos

> **Given** el documento T014 **When** se revisa **Then** cada nodo del flujo comercial tiene su entidad equivalente en Terra Link o está marcado como “roadmap” y fuera de la Home

---

### H01-US08 — Conocer capacidades relacionadas con EUDR · P0

**Tareas**
- **H01-T010 — `Capabilities`** (S): 6 tarjetas desde `home.ts`.
- **H01-T015 — `EudrSection`** (M): 3 bloques (Geolocalización · Evidencia y documentación · Riesgo / debida diligencia), CTA “Evaluar mi preparación” → `/diagnostico`, y aviso de alcance.
- **H01-T040 — Revisión de claims** (XS, recurrente): checklist legal/comercial del copy.

**Aviso de alcance (texto base):**
> AG TECH EC ayuda a organizar la información necesaria para procesos de debida diligencia. No sustituye la evaluación del operador ni constituye una certificación.

**Criterios**
> **Given** S09 **When** el usuario interactúa con un bloque o pulsa el CTA **Then** se emite `EUDR_CONTENT_EXPLORED` (bloque) o `DIAGNOSIS_CTA_CLICKED` con `section=eudr` (CTA)

> **Given** todo el copy de la Home **When** se aplica el checklist T040 **Then** no hay afirmaciones de certificación, garantía de cumplimiento ni representación del software como autoridad

---

### H01-US09 — Acceder a recursos · P0

**Tareas**
- **H01-T017 — `ResourcesSection`** (S): 2 tarjetas (Checklist EUDR, Guía de trazabilidad).
- **H01-T032 — Placeholders de landings** `/recursos/checklist-eudr`, `/recursos/guia-trazabilidad` (S).

**Criterios**
> **Given** una visita con `?utm_source=linkedin&utm_campaign=eudr_q4` **When** el usuario hace clic en un recurso **Then** llega a la landing con los mismos UTM y se emite `RESOURCE_SELECTED` con `resource_id`

---

### H01-US10 — Uso móvil completo · P0

**Tareas**
- **H01-T018 — `Header` responsive** (M): menú hamburguesa accesible (`aria-expanded`, `aria-controls`, cierre con Esc, focus trap, bloqueo de scroll).
- **H01-T034 — QA responsive** (S): matriz 360, 390, 768, 1024, 1366, 1920 px.

**Criterios**
> **Given** un viewport de 360 px **When** se recorre toda la Home **Then** no hay scroll horizontal, los textos son legibles (≥16 px base) y los objetivos táctiles miden ≥44×44 px

> **Given** el menú móvil abierto **When** se pulsa Esc o un enlace **Then** el menú se cierra y el foco vuelve al botón

> **Given** el header **When** se navega solo con teclado **Then** todos los enlaces y el CTA son alcanzables en orden lógico con foco visible
Cubre también **RF-H01-001**.

---

### H01-US11 — Saber qué CTA y sección originaron una conversión · P0

**Tareas**
- **H01-T020 — Capa de analítica** `lib/analytics/` (M): `track(event, payload)` tipado, adaptador por proveedor, cola hasta consentimiento.
- **H01-T021 — Catálogo de eventos** (S): enum de los 9 eventos de H01 §4 + esquema de payload.
- **H01-T022 — `session_id`** (XS): generado en cliente, almacenamiento de sesión, sin PII.
- **H01-T023 — Atribución de primer/último toque** (S): guardar `first_touch` y `last_touch` (`page`, `section`, `cta_id`) para adjuntarlos al formulario.
- **H01-T024 — `HOME_VIEWED`** (XS).

**Esquema mínimo de payload**
```ts
type AnalyticsPayload = {
  event_name: AnalyticsEventName; timestamp: string; page: string; section: string;
  cta_id?: string; destination?: string; session_id: string;
  utm_source?: string; utm_medium?: string; utm_campaign?: string; utm_content?: string;
  segment_id?: string; resource_id?: string;
};
```

**Criterios**
> **Given** cualquier CTA de la Home **When** se hace clic **Then** se emite `CTA_CLICKED` + el evento específico, ambos con `section`, `cta_id` y `destination` correctos

> **Given** un lead enviado desde `/demo` **When** se consulta el registro **Then** incluye el `cta_id` y la `section` del clic que originó la visita

> **Given** el usuario no ha aceptado analítica **When** navega **Then** no se envía ningún evento al proveedor externo (cola local o descarte)

---

### H01-US12 — Conservar UTMs · P0

**Tareas**
- **H01-T025b — Captura de UTMs** (S): leer en la primera página de aterrizaje, persistir durante la sesión.
- **H01-T026 — Propagación** (S): `CtaLink` añade UTMs persistidos a destinos internos de conversión; nunca a enlaces externos.

**Criterios**
> **Given** aterrizaje en `/?utm_source=x&utm_medium=y&utm_campaign=z&utm_content=w` **When** el usuario navega por 3 páginas internas y envía `/demo` **Then** el lead conserva los 4 UTM originales

> **Given** una segunda visita con UTMs distintos en la misma sesión **When** se registra **Then** se guarda como `last_touch` sin sobrescribir `first_touch`

---

### H01-US13 — Señales de intención para el equipo comercial · P1

**Tarea**
- **H01-T025 — Mapa de señales de scoring** (S): documento, no código, hasta resolver DEC-03.

| Señal | Peso inicial | ¿Va al CRM? |
|---|---|---|
| Envío formulario demo | Alto | Sí |
| Envío diagnóstico | Alto | Sí |
| `SOLUTION_SELECTED` (segmento) | Medio | Sí, como atributo |
| `EUDR_CONTENT_EXPLORED` | Medio | Sí, agregado |
| `INTEGRATION_CTA_CLICKED` | Medio (Enterprise) | Sí, agregado |
| `RESOURCE_SELECTED` | Bajo | Solo si hay lead identificado |
| `HOME_VIEWED`, `CTA_CLICKED` | — | No (solo analítica) |

> **Given** el mapa aprobado **When** se integre el CRM **Then** solo las señales marcadas “Sí” se envían, y solo para leads identificados con consentimiento

---

### H01-US14 — Información de integraciones · P1

**Tarea**
- **H01-T016 — `IntegrationsSection`** (S): API, exportación de datos e interoperabilidad, sin logos; CTA → `/integraciones` (placeholder).

> **Given** S10 **When** se pulsa “Conocer integraciones” **Then** se emite `INTEGRATION_CTA_CLICKED` y se navega a `/integraciones`
> **Given** el contenido **When** se revisa contra DEC-07 **Then** solo se mencionan capacidades verificables hoy

---

### H01-US15 — Actualizar contenido sin romper componentes · P2
Cubierta por **H01-T003**. Evolución futura: CMS headless (fuera de alcance V1).

---

## 4. Secciones restantes sin historia propia

| Tarea | Sección | Est. | Criterio clave |
|---|---|---|---|
| H01-T007 — `ProblemSection` | S03 | S | 4 problemas; cada uno enlaza (ancla) a la capacidad que lo resuelve |
| H01-T019 — `FinalCTA` | S12 | XS | Diagnóstico como primario, demo como secundario; `section=final_cta` |
| H01-T035 — `Footer` global | — | S | Enlaces legales, privacidad, cookies, contacto; reutilizable |
| H01-T036 — Páginas legales mínimas | — | S | `/privacidad`, `/cookies` con contenido provisional revisado |

**Mapa problema → capacidad (T007):**

| Problema | Capacidad |
|---|---|
| Datos fragmentados | Trazabilidad de extremo a extremo |
| Origen difícil de reconstruir | Geolocalización y parcelas · Gestión de lotes |
| Evidencia dispersa | Documentos y evidencia |
| Preparación regulatoria compleja | Evaluación de riesgo · Debida diligencia |

---

## 5. Requerimientos no funcionales → tareas

| ID | Tarea | Est. | Criterio de aceptación |
|---|---|---|---|
| H01-NFR01 | Performance | M | Lighthouse móvil ≥ 90; LCP < 2,5 s, CLS < 0,1, INP < 200 ms; imágenes con `next/image`; secciones bajo el pliegue sin JS cliente salvo S07/S08 |
| H01-NFR02 | SEO | S | `metadata` (title, description, canonical, Open Graph, Twitter), `sitemap.xml`, `robots.txt`, JSON-LD `Organization` + `SoftwareApplication`; jerarquía H1→H2→H3 sin saltos |
| H01-NFR03 | Accesibilidad | M | axe sin violaciones serias/críticas; contraste WCAG 2.2 AA; foco visible; `prefers-reduced-motion` respetado; skip link “Saltar al contenido” |
| H01-NFR04 | Seguridad | S | Cabeceras (CSP, HSTS, X-Content-Type-Options, Referrer-Policy); secretos solo server-side; rate limit en endpoints públicos |
| H01-NFR05 | Responsive | — | Cubierto por T034 |
| H01-NFR06 | Privacidad / consentimiento | M | Banner con categorías; sin cookies no necesarias antes de aceptar; preferencias editables desde footer; preparado para `MARKETING_SUPPRESSED` |
| H01-NFR07 | Observabilidad | S | Errores de formulario y fallos de envío registrados server-side con `request_id`; alerta si la tasa de error > umbral |
| H01-NFR08 | Calidad de código | S | ESLint + Prettier + `tsc --noEmit` en CI; tests unitarios de `track()`, captura de UTMs y validación de formulario; 1 test E2E por flujo crítico |

---

## 6. Flujos E2E críticos (QA de cierre)

Automatizar con Playwright (o la herramienta que defina T001):

**E2E-01 — Home → Demo**
> **Given** aterrizaje en `/?utm_source=test&utm_campaign=e2e`
> **When** clic en “Solicitar una demostración” del hero, completar y enviar el formulario
> **Then** confirmación visible · lead persistido con `cta_id=hero_demo`, `section=hero` y UTMs · eventos `HOME_VIEWED`, `CTA_CLICKED`, `DEMO_CTA_CLICKED` emitidos

**E2E-02 — Home → Diagnóstico**
> Igual que E2E-01 desde “Evaluar mi trazabilidad” de la conversión final → `cta_id=final_cta_diagnosis`

**E2E-03 — Navegación móvil completa**
> Viewport 390 px, abrir menú, navegar a cada destino del header, ninguno devuelve 404

**E2E-04 — Segmentación**
> Seleccionar cada segmento con teclado y navegar a su página

---

## 7. Plan de sprints propuesto

| Sprint | Objetivo | Tareas |
|---|---|---|
| **S0 — Fundaciones** | Repo entendido, base técnica, contenido tipado | T001–T004, DEC-01/02/04/05/06 |
| **S1 — Narrativa y conversión** | Home navegable de punta a punta con CTAs reales | T005–T010, T018, T019, T030, T031, T033, T035 |
| **S2 — Segmentación, E2E, EUDR y medición** | Secciones interactivas + analítica + UTMs | T011–T015, T017, T020–T026, T032, T040 |
| **S3 — Calidad y cierre** | NFR, P1, QA | T016, T025, T034, T036, NFR01–NFR08, E2E-01..04 |

---

## 8. Definition of Done por tarea

Una tarea `H01-Txxx` está terminada cuando:

1. Cumple sus criterios Given/When/Then.
2. Pasa lint, typecheck y build en CI.
3. Funciona en móvil y desktop (matriz T034 para componentes visuales).
4. Es navegable por teclado y no introduce violaciones axe serias.
5. El texto proviene de `home.ts` (no hardcodeado).
6. Emite los eventos definidos con payload correcto (si aplica).
7. Fue revisada en PR por al menos una persona.

**H01 se cierra** cuando todas las tareas P0 cumplen su DoD y E2E-01 y E2E-02 pasan en el entorno de staging.

---

## 9. Trazabilidad requerimiento → historia → tarea

| RF | Historias | Tareas |
|---|---|---|
| RF-H01-001 Header | US10 | T018 |
| RF-H01-002 Hero | US01, US02, US03 | T005, T006 |
| RF-H01-003 Problema | US01 | T007 |
| RF-H01-004 Solución | US07 | T008, T014 |
| RF-H01-005 Cómo funciona | US07 | T009 |
| RF-H01-006 Capacidades | US08 | T010 |
| RF-H01-007 Segmentación | US04, US05, US06 | T011, T012 |
| RF-H01-008 Trazabilidad E2E | US07 | T013, T014 |
| RF-H01-009 EUDR | US08 | T015, T040 |
| RF-H01-010 Integraciones | US14 | T016 |
| RF-H01-011 Recursos | US09, US12 | T017, T032, T026 |
| RF-H01-012 Conversión final | US02, US03, US11 | T019 |
| §4 Analítica | US11, US12, US13 | T020–T026 |
| §6 NFR | US10 | NFR01–NFR08 |
