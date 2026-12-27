# CRM interno AGRODEVEC

Aplicación interna para gestionar contactos, cuentas, campañas, oportunidades, tareas comerciales, consentimiento y métricas.

## Puesta en marcha (local)

```bash
# 1. Base de datos
docker compose up -d postgres

# 2. Variables
cd apps/crm
cp .env.example .env          # complete CRM_INGEST_SECRET y CRM_CRON_SECRET (openssl rand -hex 32)
npm install

# 3. Tablas y datos iniciales
npm run setup

# 4. Superusuario (pide la contraseña por consola; al primer ingreso obliga a cambiarla)
npm run superadmin -- --email gerencia@su-dominio.ec --name "Nombre Apellido"

# 5. Arrancar
npm run dev                   # http://localhost:3002
```

En `apps/marketing/.env.local` configura `CRM_URL=http://localhost:3002` y el mismo `CRM_INGEST_SECRET` para enviar los formularios al CRM.

## Producción

- `npm run build && npm run db:deploy && npm start` (puerto 3002) detrás de HTTPS, por ejemplo `crm.<dominio de AGRODEVEC>`.
- Motor: `ENGINE_AUTORUN_SECONDS=300` en un servidor propio, o un cron cada 5 minutos a `GET /api/cron` con
  `Authorization: Bearer $CRM_CRON_SECRET` (Vercel Cron, cron del servidor o `npm run engine:run`).
- Correo: variables `SMTP_*`. Sin ellas el CRM trabaja en **modo prueba** (los correos quedan en Correos → Bandeja).
- Antes de activar el envío real: SPF, DKIM y DMARC del dominio, razón social en Configuración → Operación, revisión de
  las plantillas marcadas «Revisar».

## Respaldo

`npm run backup` crea una copia comprimida y verificada de la base. Con `BACKUP_DIR` (y `BACKUP_KEEP`) configurados, el motor la hace cada día desde las 02:00. Ver MKT-14 §2.6.

## Asistente de IA (MCP)

Servicio `POST /api/asistente/<herramienta>` para el conector de `apps/crm-mcp`, con la clave única del superusuario (Configuración › Asistente IA). Ver MKT-14 §2.7.

## Pruebas

`npm test` y `npm run typecheck`. Las pruebas completas de cada entrega están en `scripts/qa-*.ts` (necesitan PostgreSQL y Mailpit).

## Tecnología

Next.js 16 (App Router, Server Actions), PostgreSQL con Drizzle ORM (sin binarios), nodemailer (SMTP), bcryptjs.
Migraciones SQL en `drizzle/` (generar con `npm run db:generate` tras cambiar `src/db/schema.ts`).
