# Prueba completa de solicitud de demo — 2026-12-26T21:53:29.121Z

**Resultado: APROBADA** (16/16 pasos). Lead de prueba: Exportadora Prueba Final MY4YHQU9 (g…@exportadora-final-my4yhqu9.qa-my4yhqu9.test).
Todo en local: sitio 3001, CRM 3002, Terra Link API 4000 y web 3000; correos por SMTP a Mailpit (no salen a internet). La contraseña del lead se generó al azar y no se registró.

| # | Paso | Resultado | Detalle | Captura |
|---|---|---|---|---|
| 1 | El lead pide «Probar Terra Link 5 días», completa el diagnóstico y acepta las condiciones | OK | Exportadora Prueba Final MY4YHQU9 | 01-sitio-formulario.png |
| 2 | Antes de confirmar el correo, el CRM no tiene el contacto | OK |  |  |
| 3 | El CRM envía el correo de confirmación | OK |  |  |
| 4 | El lead confirma desde el correo y ve su resultado | OK | Gabriela, este es el estado de su trazabilidad | 04-sitio-confirmado.png |
| 5 | El CRM registra el contacto con el correo verificado | OK | Lead Score 68 · SQL |  |
| 6 | El CRM decide la demo y la pide a Terra Link | OK | decisión A · PROVISIONADA · trl_Q4sA9hN1bUCQ · el diagnóstico (b1) corrige el perfil del formulario: EXPORTER → BUYER / pidió demo en el diagnóstico con Fit 40 ≥ 20 |  |
| 7 | El CRM envía el acceso: usuario, enlace para crear la contraseña y dirección de ingreso | OK | http://localhost:3000 |  |
| 8 | El lead crea su contraseña con el enlace y entra a su espacio de demo | OK | /organizaciones/e25697ef-f7d3-441b-8311-8d713983e3f4 | 08-terralink-crear-contrasena.png |
| 9 | Ve su organización «DEMO · empresa» con datos de ejemplo | OK |  | 09-terralink-espacio-demo.png |
| 10 | Vuelve a entrar desde la dirección del correo con su usuario y contraseña | OK | http://localhost:3000/ | 10-terralink-ingreso-usuario-clave.png |
| 11 | Terra Link informa al CRM el primer ingreso (TRIAL_STARTED) | OK |  |  |
| 12 | El súper administrador ve la demo en Plataforma → Demos (origen CRM, primer ingreso) | OK | Exportadora Prueba Final MY4YHQU9 Gabriela Prueba · gerencia@exportadora-final-my4yhqu9.qa-my4yhqu9.test Desde el CRM · trl_Q4sA9hN1bUCQ Comprador / importador  | (captura solo en el informe local: muestra otros contactos de prueba) |
| 13 | El súper administrador extiende la demo desde la plataforma | OK |  | (captura solo en el informe local) |
| 14 | El CRM registra la extensión hecha en la plataforma (TRIAL_EXTENDED) y la cuenta | OK | vence 2027-01-02 · extensiones 1 |  |
| 15 | El comercial ve en la ficha del contacto todo el recorrido | OK | sesión de prueba local (la contraseña guardada no coincide) | 15-crm-ficha-contacto.png |
| 16 | La demo figura en la cola «Demos de autoservicio» del CRM | OK |  | 16-crm-demos-autoservicio.png |

## Línea de tiempo del contacto en el CRM

| Momento (UTC) | Evento | Puntos comerciales |
|---|---|---|
| 2026-12-26 12:00:00 | TRIAL_ACTIVE_DAY | 0 |
| 2026-12-26 21:53:33 | CONTACT_CREATED | 0 |
| 2026-12-26 21:53:33 | ACCOUNT_ASSOCIATED | 0 |
| 2026-12-26 21:53:33 | FORM_SUBMITTED | 0 |
| 2026-12-26 21:53:33 | DIAGNOSIS_STARTED | 0 |
| 2026-12-26 21:53:33 | DIAGNOSIS_COMPLETED | 0 |
| 2026-12-26 21:53:33 | COMMERCIAL_INTENT_DETECTED | 0 |
| 2026-12-26 21:53:33 | DEMO_REQUESTED | 0 |
| 2026-12-26 21:53:33 | SQL_REACHED | 0 |
| 2026-12-26 21:53:33 | WELCOME_SENT | 0 |
| 2026-12-26 21:53:33 | TRIAL_EVALUATED | 0 |
| 2026-12-26 21:53:33 | TRIAL_GRANTED | 0 |
| 2026-12-26 21:53:35 | EMAIL_VERIFIED | 0 |
| 2026-12-26 21:53:39 | TRIAL_STARTED | 0 |
| 2026-12-26 21:53:41 | TRIAL_EXTENDED | 0 |

## Correos enviados por el CRM a la persona

| Plantilla | Estado | Asunto |
|---|---|---|
| vf1 | SENT | Confirme su correo para ver su diagnóstico |
| dg1 | SENT | Le damos la bienvenida: el resultado de su diagnóstico de trazabilidad |
| d1 | SENT | Recibimos su solicitud de demostración |
| t0_demo_acceso | SENT | Gabriela, su demo de Terra Link está lista (5 días) |