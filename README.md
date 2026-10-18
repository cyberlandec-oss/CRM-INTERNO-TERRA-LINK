# Marketing y ventas

Monorepo de AG TECH EC para el sitio de marketing y el CRM interno de gestión comercial.

## Aplicaciones

- `apps/marketing`: sitio público y flujos de captación, diagnóstico y contacto. Puerto `3001`.
- `apps/crm`: CRM interno para contactos, cuentas, campañas, oportunidades y operación comercial. Puerto `3002`.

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
npm run typecheck
npm run test:crm
npm run build:marketing
npm run build:crm
```

## Documentación

- [Índice de documentación](docs/README.md)
- [Checkpoint maestro de Marketing Automation y Ventas V1.0](docs/marketing/MKT-00-RESUMEN-MAESTRO-CHECKPOINT.md)
- [Plan maestro de marketing](docs/marketing/MKT-00-PLAN-MAESTRO.md)
