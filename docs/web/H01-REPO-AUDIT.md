# H01-REPO-AUDIT — Revisión del repositorio Terra Link (T001)

**Fecha:** 2026-10-04
**Repositorio revisado:** `TERRA LINK EUDR CACAO ECUADOR` (copia local, rama `main`)
**Alcance:** estructura, stack del frontend, CI/testing, despliegue y verificación de las afirmaciones de H01-COPY contra el modelo de datos real (T014).
**Método:** lectura de configuración, `schema.prisma`, controladores y documentación de `docs/`. No se ejecutó código.

---

## 1. Resumen ejecutivo

1. **`/` ya está ocupado.** `apps/web` es el dashboard operativo de Terra Link: `src/app/page.tsx` es un componente cliente con login y panel de control en la raíz. La Home de marketing no puede vivir en `/` de esa app sin mover el producto.
2. **Decisión aprobada (DEC-01, 2026-10-04): crear una app nueva `apps/marketing`** dentro del monorepo, desplegada en el dominio público (ej. `agtech.ec`), y dejar `apps/web` como aplicación del producto (ej. `app.agtech.ec`).
3. **Stack confirmado:** Next.js **16.3.1** (App Router) + React 19.2 + TypeScript strict, npm workspaces, Node ≥ 22.13. **Sin Tailwind**: CSS global plano con tokens propios. `AGENTS.md` advierte que esta versión de Next tiene cambios incompatibles: hay que leer `node_modules/next/dist/docs/` antes de escribir código (aplica también a Copilot).
4. **De los 8 `⚠ VALIDAR` del copy:** 3 confirmados, 4 requieren ajuste de texto y 1 sigue siendo decisión de negocio. Además aparecieron **2 afirmaciones que el producto no soporta hoy** (mapa de parcelas y carga de documentos). El copy ya fue corregido (ver §5).

---

## 2. Estructura actual

```text
TERRA LINK EUDR CACAO ECUADOR/
├── apps/
│   ├── api/        NestJS 11 + Prisma 6 + PostgreSQL/PostGIS, Redis, worker de riesgo
│   ├── mobile/     Expo (captura offline, en QA)
│   └── web/        Next.js 16 — dashboard operativo (login + control room) en "/"
│       └── src/app/{layout.tsx, page.tsx, globals.css, api/[...path]/route.ts}
├── packages/
│   └── domain/     tipos y reglas compartidas (@terra-link/domain)
├── docs/           ~35 documentos técnicos, OpenAPI v1, ADRs, evidencias
├── tests/e2e/      Playwright (dashboard.spec.ts, traceability.spec.ts)
├── monitoring/     Prometheus/Grafana/Alertmanager
├── .github/workflows/ci.yml
├── playwright.config.ts · docker-compose*.yml · ecosystem.config.js (PM2)
└── package.json    workspaces: apps/*, packages/*
```

### `apps/web` en detalle

| Aspecto | Estado actual | Impacto para H01 |
|---|---|---|
| Rutas | Solo `/` (dashboard) y `/api/[...path]` (proxy a la API) | Conflicto directo con la Home |
| Renderizado | `page.tsx` es `"use client"` completo | Inadecuado para una página SEO/performance |
| Estilos | `globals.css` (~6 KB), sin Tailwind ni CSS Modules | Reutilizar tokens, no el CSS |
| Fuentes | Space Grotesk + DM Mono vía `@import` de Google Fonts | En marketing usar `next/font` (evita bloqueo de render) |
| Tokens de color | `--ink #17221d` · `--paper #e9eee4` · `--moss #58745b` · `--lime #c8df64` · `--muted #708073` · `--red #b95d48` | **No alineados con la marca.** Marketing usa los tokens del brand book (H01-BRAND-ALIGNMENT §3) |
| Idioma | `<html lang="es">`, pero UI del login en inglés (“Welcome back”, “Enter workspace”) | Inconsistencia de marca a corregir fuera de H01 |
| Metadata | Solo `title` y `description` genéricos | Marketing necesita metadata completa |
| Lint | Existe `eslint.config.mjs`, pero **eslint no está en devDependencies** y no hay script `lint` | Añadir en la app nueva |
| Tests unitarios | No hay runner en web | Añadir Vitest en marketing (ya se usa en API) |
| Script `start` | **No existe**, aunque PM2 lo referencia | Ya documentado como brecha en la guía de despliegue |
| Proxy API | `http://localhost:4000` hardcodeado; cookies `secure: false` | No afecta a marketing; sí al despliegue del producto |

### CI y testing

- CI: `typecheck` (todas las workspaces con `--if-present`) → `build-api` → `test-suite` (tests API + `build:web` + Playwright) → exports de cumplimiento.
- Playwright: un solo proyecto `chromium` desktop, `testDir: tests/e2e`, `webServer` levanta API + web. **El E2E del dashboard navega a `/` y espera el login**: cualquier cambio de `/` en `apps/web` lo rompe.
- Una app `apps/marketing` con script `typecheck` entra automáticamente en el job de typecheck.

### Hallazgos menores

- Hay un repositorio git anidado en `.github/TERRA LINK/` (con su propio `.git` y remoto). Parece accidental; conviene revisarlo y retirarlo.
- `README` pide Node 20.13+, `package.json` exige ≥ 22.13 (CI usa 22.13).

---

## 3. Decisión de arquitectura: dónde vive la Home

| Opción | Descripción | Ventajas | Desventajas |
|---|---|---|---|
| **A. `apps/marketing` (recomendada)** | Nueva app Next.js en el monorepo, dominio público propio | Aislamiento de cookies de sesión y CSP; páginas estáticas rápidas; despliegues independientes; no rompe el E2E ni el dashboard; mismo stack y tokens | Una app más que desplegar; header/footer no se comparten con el producto (no es necesario) |
| B. Route groups en `apps/web` | Mover el dashboard a `/app` y la Home a `/` con `(marketing)` y `(app)` | Un solo despliegue | Mezcla tráfico anónimo con sesión autenticada; obliga a refactorizar el dashboard, el proxy y el E2E; un error en marketing puede tumbar el producto |
| C. Repositorio separado | Web de marketing fuera del monorepo | Aislamiento total | Pierde tokens/tipos compartidos y CI común; contradice H01 §7 (“evitar una segunda arquitectura arbitraria”) |

**Propuesta:** opción A. Estructura ajustada de H01 §7:

```text
apps/marketing/                 @terra-link/marketing
├── src/
│   ├── app/
│   │   ├── layout.tsx          next/font, metadata base, Header/Footer, ConsentBanner
│   │   ├── page.tsx            Home (Server Component)
│   │   ├── demo/  diagnostico/
│   │   ├── plataforma/  eudr/  integraciones/  nosotros/  contacto/
│   │   ├── soluciones/[segmento]/
│   │   ├── recursos/[recurso]/
│   │   ├── privacidad/  cookies/
│   │   ├── api/leads/route.ts  endpoint server-side de formularios
│   │   ├── sitemap.ts  robots.ts  opengraph-image.tsx
│   ├── components/{marketing,ui}/
│   ├── content/marketing/home.ts
│   └── lib/{analytics,attribution,consent,marketing}/
├── tests/                      Vitest (unit)
├── e2e/                        Playwright (proyecto propio, sin API)
├── package.json  tsconfig.json  next.config.ts  eslint.config.mjs
```

**Cambios fuera de la app nueva:** script raíz `dev:marketing` / `build:marketing`; proyecto `marketing` en `playwright.config.ts` (o config propia) que no levante la API; paso `build:marketing` en CI; entrada en `ecosystem.config.js` cuando se defina el despliegue.

---

## 4. Verificación del modelo (T014)

Flujo comercial de H01 contra el modelo real (`schema.prisma`, `docs/architecture.md`):

| Nodo comercial | Entidad real | Estado |
|---|---|---|
| Productor | `Producer` | ✅ |
| Parcela | `Plot` (GeoJSON + PostGIS, SRID 4326) | ✅ |
| Entrega | `Delivery` (productor + parcela + kg + fecha) | ✅ |
| Procesamiento | `Processing` (lote entrada → lote salida, pérdidas) + `InternalStage` | ✅ |
| Lote | `Lot` + `LotInput` (varias entregas por lote) + balance de masa | ✅ |
| Evidencia / riesgo | `Evidence`, `EvidenceLink`, `RiskAssessment`, `RiskFactor`, `MitigationAction`, `Verification` | ✅ |
| Exportación | `Shipment` + `LotOutput` (relación `SHIPPED_IN`) | ✅ |
| Debida diligencia | `DueDiligenceCase` con estados `DRAFT → … → READY → EXPORTED`, paquete JSON / GeoJSON / PDF | ✅ |
| Trazabilidad hacia atrás / adelante | API `traceability/:tipo/:id/upstream` y `/downstream` | ✅ con matiz: la matriz interna la marca como **parcial** (falta traversal completo en todos los sentidos) |

**Conclusión:** el flujo de S04 y S08 corresponde al modelo real. Se puede publicar como vista conceptual.

---

## 5. Validación de afirmaciones del copy

| # | Afirmación en H01-COPY | Evidencia en el repo | Resultado | Acción aplicada |
|---|---|---|---|---|
| 1 | Nodos del flujo | Ver §4 | ✅ Confirmado | Ninguna |
| 2 | “coordenadas o polígono de cada parcela” | Regla: `Point` < 4 ha, `Polygon` ≥ 4 ha (`docs/producers-plots.md`) | ✅ Confirmado | Ninguna |
| 2b | “visualícelas en el mapa” (S06) | Vista de mapa GIS **pendiente** (matriz, puntos 64-69) | ❌ No soportado | Eliminado |
| 3 | Evaluación de riesgo y registro de mitigación | Motor explicable, factores, acciones, verificaciones (`docs/mitigation-verification.md`) | ✅ Confirmado | Se añade “verificaciones” |
| 3b | Riesgo satelital (no afirmado en el copy) | Solo conector **mock** en desarrollo; proveedores reales pendientes | ⚠ No afirmar | Añadido a la lista negra temporal |
| 4 | “fermentación, secado y mezcla” | Etapas: `RECEPTION`, `WEIGHING`, `FERMENTATION`, `DRYING`, `STORAGE`, `PACKAGING`. Mezcla: un lote admite varias entregas, pero no hay fusión de lotes | ⚠ Parcial | “mezcla” → “almacenamiento” / “empaque” |
| 5 | Acceso directo de compradores | Un solo rol sembrado (`admin`), aislamiento por organización; sin rol comprador, sin referencias públicas ni QR (pendiente) | ❌ No soportado | Segmento compradores reescrito: reciben expedientes del proveedor |
| 6a | API | API REST `/api/v1` documentada en OpenAPI, autenticación JWT de usuario; API pública **pendiente** | ⚠ Parcial | Texto: “API REST documentada (OpenAPI)” sin “pública”; integración bajo acuerdo |
| 6b | Exportación de datos | Paquete DDS en JSON, GeoJSON y PDF; export CSV de auditoría | ✅ Confirmado | Formatos concretos en el copy |
| 6c | Interoperabilidad | Catálogo KDE/CTE implementado como base | ✅ Base | Texto: “modelo de datos basado en eventos críticos (CTE) y datos clave (KDE)” |
| 7 | Qué entrega el diagnóstico | No existe en el repo | ⏳ Decisión de negocio (DEC-04) | Sin cambios |
| 8 | Contexto EUDR y aviso | Asunto legal | ⏳ Revisión legal | Sin cambios |
| 9 | “Adjunte documentos” (S06) | `Evidence` guarda nombre, tipo y URI; pipeline de carga, checksum y antivirus **pendiente** | ⚠ Parcial | “Adjunte” → “Vincule” |

**Capacidades verificadas que el copy puede aprovechar:** expediente de debida diligencia exportable (JSON, GeoJSON, PDF); balance de masa con pérdidas por etapa; historial de auditoría append-only; aislamiento por organización.

**No anunciar todavía:** monitoreo satelital real, mapa de parcelas, carga de documentos, app móvil de campo (QA físico pendiente), importación desde Excel, QR/referencias públicas, portal del comprador, API pública.

---

## 6. Decisiones que cambian tras la revisión

| ID | Antes | Ahora |
|---|---|---|
| DEC-01 | Supuesto: `web/` separada | ✅ **Aprobada:** `apps/marketing` en el monorepo (opción A) |
| DEC-06 | Supuesto: Tailwind si no hay nada | **No hay Tailwind.** Propuesta: CSS Modules + tokens CSS del brand book (cero dependencias nuevas). Tailwind sigue siendo opción si el equipo lo prefiere |
| DEC-07 | Integraciones desconocidas | Verificado: API REST documentada (JWT), export JSON/GeoJSON/PDF, KDE/CTE base. S10 se puede publicar con esos tres puntos |
| **DEC-09** | — | ✅ **Resuelta por el brand book (§11):** AG TECH EC firma el sitio; Terra Link es la plataforma. Pendiente de ratificación legal |
| **DEC-10** | — | **Propuesta:** `agtech.ec` (sitio público, según brand book) y subdominio para la plataforma; falta confirmar registro y destino de “Iniciar sesión” |

---

## 7. Próximo paso

**H01-TECH-SPEC**, construida sobre la opción A: contratos de componentes, tipos de `home.ts`, capa de analítica/atribución, endpoint de leads, configuración de Next 16 (tras leer su documentación local), tokens, testing y CI.
