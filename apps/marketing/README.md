# Sitio de marketing AGRODEVEC

Sitio público con páginas informativas, captación de contactos, consentimiento y analítica.

## Ejecutar en local

Desde la raíz del monorepo:

```bash
npm install            # registra el nuevo workspace
npm run dev:marketing  # http://localhost:3001
```

Producción local:

```bash
npm run build:marketing
npm run start --workspace=@agrodevec/marketing
```

El sitio puede ejecutarse sin el CRM. Para enviar formularios al CRM, configura las variables descritas en `.env.example`.

## Estructura

| Ruta | Contenido |
|---|---|
| `src/content/marketing/` | Contenido editable de las páginas públicas |
| `src/components/marketing/` | Secciones, formularios y controles de consentimiento |
| `src/components/ui/` | Enlaces, secciones e iconos compartidos |
| `src/lib/analytics/` | Catálogo de eventos y `track()` con cola hasta consentimiento |
| `src/lib/attribution/` | Captura de UTMs, first/last touch, `session_id` |
| `src/lib/leads/` | Validación cliente/servidor y conexión opcional al CRM |
| `src/app/api/` | Endpoints de captación, eventos y preferencias |
| `src/styles/` | Tokens visuales, estilos base y secciones |

## Pendientes conocidos

- **Logos:** `BrandMarks.tsx` usa marcadores de texto. Sustituir por los SVG maestros aprobados.
- **Iconos:** `Icon.tsx` es provisional; sustituir por el kit SVG del brand book manteniendo los nombres.
- **Analítica:** adaptador `window.dataLayer`; los eventos solo salen tras aceptar cookies de analítica.
- **Contenido:** completar y revisar los textos comerciales antes de publicar.
- **Fuente:** Inter (SIL OFL 1.1) autoalojada en `src/app/fonts/` para no depender de red al compilar.
