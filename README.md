# Marketing y ventas

Monorepo de AGRODEVEC para el sitio de marketing y el CRM interno de gestión comercial.

## Aplicaciones

- `apps/marketing`: sitio público y flujos de captación, diagnóstico y contacto. Puerto `3001`.
- `apps/crm`: CRM interno para contactos, cuentas, campañas, oportunidades y operación comercial: embudo y lead scoring, demos y SLA, tareas y agenda, avisos, origen de los leads y proyección de ventas, WhatsApp en la ficha, exportación a Excel, respaldo diario, informe semanal y servicio del asistente de IA. Puerto `3002`.
- `apps/crm-mcp`: conector MCP del CRM para el asistente de IA de la gerencia, de uso personal: 8 consultas y 7 acciones. Se empaqueta como extensión de Claude Desktop (`.mcpb`).
- `apps/landings`: landings de campañas pagadas (LinkedIn, Meta). App separada del sitio, sin enlaces desde él y no indexable; conectada al CRM con confirmación del correo.
- `docs/web/artefacto`: versión estática del sitio publicada como artefacto de Claude, con su generador.

## Requisitos

- Node.js `22.13` o superior
- npm `10` o superior
- PostgreSQL para el CRM

## Desarrollo

```bash
npm install
npm run dev:marketing
npm run dev:crm
```

Configura las variables de cada aplicación usando [apps/marketing/.env.example](apps/marketing/.env.example) y [apps/crm/.env.example](apps/crm/.env.example). Para inicializar la base de datos y conocer los comandos de operación del CRM, consulta [apps/crm/README.md](apps/crm/README.md).

## Validación

```bash
npm run typecheck        # sitio, CRM y conector
npm run test:crm
npm run test:mcp
npm run build:marketing
npm run build:crm
npm run dev:landings     # landings de campañas en http://localhost:3003/checklist-eudr
npm run pack:mcpb        # genera apps/crm-mcp/paquete/crm-terra-link-<versión>.mcpb y lo prueba
```

GitHub Actions ejecuta estos mismos pasos en cada cambio a `main` (`.github/workflows/ci.yml`). No necesita base de datos ni secretos.

Las pruebas completas de cada entrega (`apps/crm/scripts/qa-*.ts`) corren contra el CRM local con PostgreSQL y Mailpit. Sus resultados están en `docs/marketing/evidencia/`.

## Operación del CRM

- Respaldo: `npm run backup -w @agrodevec/crm`. Con `BACKUP_DIR` configurado, el motor lo ejecuta cada día.
- Asistente de IA: el superusuario genera su clave en Configuración › Asistente IA e instala el `.mcpb` en Claude Desktop (ver MKT-14 §2.7).

## Documentación

- [Índice de documentación](docs/README.md)
- [Checkpoint maestro de Marketing Automation y Ventas V1.0](docs/marketing/MKT-00-RESUMEN-MAESTRO-CHECKPOINT.md)
- [Plan maestro de marketing](docs/marketing/MKT-00-PLAN-MAESTRO.md)
- [CRM interno y sus entregas (MKT-14)](docs/marketing/MKT-14-CRM.md)
- [Auditoría de seguridad y SEO del sitio (MKT-17)](docs/marketing/MKT-17-AUDITORIA-SEO-SEGURIDAD.md)
- [Landings de campañas pagadas (MKT-18)](docs/marketing/MKT-18-LANDINGS-CAMPANAS.md)
- [Artefacto del sitio: cómo se genera y publica](docs/web/artefacto/LEEME.md)
