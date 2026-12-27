# AGRODEVEC · Home, landings y CRM interno — contenido del repositorio (actualizado 27-12-2026)

| Carpeta | Contenido |
|---|---|
| `apps/marketing` | Código del sitio público: Home, landings de soluciones (exportadores, cooperativas, compradores), precios, EUDR, recursos, blog, diagnóstico de trazabilidad con confirmación de correo, demo y contacto. Next.js + TypeScript |
| `apps/marketing/public/recursos/archivos` | PDF descargables: checklist EUDR y guía práctica de trazabilidad |
| `apps/crm` | CRM interno: login y roles, lead scoring, workflows de correo (nurturing, BOFU, conversión, ABM, re-engagement), handoff con SLA, oportunidades, campañas, LOPDP, dashboards, confirmación de correo y plan recomendado. Next.js + PostgreSQL (Drizzle) |
| `apps/crm-mcp` | Conector MCP del CRM para el asistente de IA de la gerencia, de uso personal; se empaqueta como `.mcpb` para Claude Desktop |
| `docs/web/artefacto` | Versión estática del sitio publicada como artefacto de Claude y su generador (`generar.py`) |
| `docs/marketing` | Plan de marketing MKT-00 a MKT-17 (.md) con sus versiones Word/Excel, inventario de materiales (MKT-01) y plantillas HTML de correo |
| `docs/web` | Documentación de la Home y landings: H01 (backlog, wireframe, copy, alineación de marca, auditoría del repo, despliegue en Vercel) y L02 soluciones |
| `docs/manuales` | Manuales de usuario del CRM en PDF por rol (Superusuario, Marketing, Comercial, Solo lectura), resúmenes por rol, capturas y pruebas del flujo de confirmación de correo |
| `presentaciones` | Presentación comercial Terra Link (.pptx) |
| `recursos` | Imanes de leads en PDF |
| `vistas-previas` | Capturas de la Home, landing de exportadores, diagnóstico y correo; vista previa HTML de la Home |
| `.git` | Historial del repositorio |

Notas:
- No incluye `node_modules` ni compilados: ejecute `npm install` en la raíz.
- No incluye archivos `.env` con claves: use los `.env.example` de cada app.
- CRM: `npm run db:deploy` (migraciones) y `npm run db:seed` antes del primer uso. Ver `apps/crm/README.md` y `docs/marketing/MKT-14-CRM.md`.
- `MKT-14 CRM interno.docx` es la versión del 7-10; la versión vigente es `MKT-14-CRM.md` (incluye la confirmación de correo y el plan recomendado).
