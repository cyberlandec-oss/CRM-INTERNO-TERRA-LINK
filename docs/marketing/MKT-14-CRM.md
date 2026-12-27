% MKT-14 · CRM interno: scoring, workflows de correo y dashboards
%% Sistema construido el 7-10-2026 en apps/crm · implementa MKT-00 a MKT-08 · uso interno del personal de AGRODEVEC

## Resumen

El CRM interno reemplaza la herramienta externa que MKT-09 proponía evaluar. Recibe cada formulario del sitio, calcula el Lead Score y el Account Score, decide en qué workflow está cada persona, envía los correos que corresponden a su puntaje y a su nivel en el embudo, avisa al equipo comercial y muestra los dashboards de MKT-08.

| Pieza | Dónde |
|---|---|
| Aplicación | `apps/crm` (Next.js 16 + PostgreSQL), puerto 3002, dominio sugerido `crm.agtech.ec` |
| Acceso | Usuario y contraseña. Roles: Superusuario, Marketing, Comercial, Solo lectura |
| Conexión con el sitio | `apps/marketing` envía cada formulario firmado (HMAC) a `/api/ingest/*` |
| Correo | SMTP genérico (Zoho, Google Workspace, Microsoft 365). Sin SMTP: modo prueba |
| Base de datos | Base `terra_link_crm`, separada de la plataforma Terra Link |

# 1. Acceso y seguridad

| Regla | Valor |
|---|---|
| Superusuario | Se crea por consola: `npm run superadmin -- --email … --name "…"`. Al primer ingreso obliga a cambiar la contraseña |
| Altas de usuarios | Solo el superusuario, en Configuración → Usuarios. El sistema genera una contraseña temporal que se muestra una sola vez |
| Contraseñas | 12+ caracteres con letras y números, cifradas con bcrypt |
| Sesión | 12 horas; se cierran todas al restablecer la contraseña o desactivar al usuario |
| Bloqueo | 15 minutos tras 5 intentos fallidos; límite de 30 intentos por conexión cada 15 minutos |
| Auditoría | Ingresos, cambios de usuarios, ajustes, plantillas, bajas, exportaciones y eliminaciones (solo superusuario) |
| Protección | Siempre queda al menos un superusuario activo; la eliminación de datos (LOPDP) solo la hace el superusuario |

| Rol | Puede |
|---|---|
| Superusuario | Todo: usuarios, puntuación, operación y metas, SMTP, auditoría, eliminar contactos |
| Marketing | Contactos, plantillas, campañas, workflows, ajustes manuales de puntaje, ejecutar el motor |
| Comercial | Contactos, demos y handoff, oportunidades, cuentas ABM, correos manuales (D2, D4, D5, cierre) |
| Solo lectura | Dashboards y fichas |

# 2. Recorrido de un lead

| Paso | Qué hace el sistema |
|---|---|
| Confirmación del correo | Diagnóstico, demo y contacto: el sitio revisa que el dominio reciba correo (MX) y el CRM envía un enlace de un solo uso (vf1, vence en 24 h). Nada entra al CRM hasta que la persona lo abre (ver §2.1) |
| Formulario del sitio | Valida, deduplica por correo, crea o actualiza el contacto, asocia la cuenta por dominio corporativo, guarda primer y último toque (UTM, página, CTA) y el consentimiento con su versión |
| Scoring inicial | Fit del formulario + eventos. Si el ICP es válido y llega a 70 → MQL. Si además hay intención comercial y al menos 50 puntos → SQL |
| Recurso | Envía n00 (entrega del PDF, transaccional) y, con opt-in, entra a WF-02 |
| Demo o contacto | Crea el handoff (WF-04), pausa el nurturing, asigna responsable, envía D1 o c1 y avisa al comercial |
| Diagnóstico | Al confirmar el correo: recalcula el diagnóstico desde las respuestas, suma su delta al score, actualiza la cuenta, calcula el plan sugerido, envía la bienvenida con el resultado, el camino y el plan (dg1) y, si pidió demo o piloto, crea el handoff |
| Clic en un correo | Suma +2 (una vez por correo, máximo +8 por semana) y reactiva si estaba en re-engagement o inactivo |
| Visitas posteriores | Con cookies analíticas aceptadas, las visitas a soluciones, plataforma y EUDR suman +3 (una vez cada 7 días) |

## 2.1 Confirmación del correo y plan recomendado (8-10-2026)

| Paso | Detalle |
|---|---|
| 1. Envío del formulario | El sitio valida los campos y que el dominio del correo reciba correo (registro MX). Si el DNS no responde, no bloquea |
| 2. Pendiente | El CRM guarda el envío en `pending_submissions` y manda vf1 «Confirme su correo». El mismo correo y tipo reutiliza el pendiente; máx. 5 envíos por correo al día; reenvío cada 60 s |
| 3. Enlace | Lleva a `agtech.ec/confirmar`. La página lo confirma por POST (los antivirus de correo no pueden confirmarlo solos) y borra el token de la barra de direcciones. En la bandeja del CRM el enlace aparece enmascarado |
| 4. Ingreso | El envío entra al CRM igual que antes (WF-01 → WF-03/WF-04, scoring, handoff, aviso al equipo) más el evento «Confirmó su correo». La ficha muestra la fecha de confirmación |
| 5. Resultado | Diagnóstico: madurez, por dónde empezar, camino propuesto, plan recomendado y beneficios, en pantalla y en el correo dg1. Demo/contacto: confirmación con SLA de 4 h hábiles. La pestaña original se actualiza sola si la persona confirma desde el celular |
| 6. Limpieza (LOPDP) | Sin confirmar: se borran a los 7 días. Confirmados: a los 30 (sus datos ya viven en el contacto) |

**Plan recomendado (propuesta inicial, `lib/diagnosis/plan.ts`):** por número de productores o proveedores (menos de 50 → Starter · 50–500 → Professional · 500–2.000 → Business · más de 2.000 → Business, o Enterprise con más de 5 centros e integración) · importador o fabricante grande → Enterprise · necesita integración → mínimo Professional · Piloto EUDR primero si eligió piloto o si la madurez promedio es menor al 50 % (salvo Starter y Enterprise). Los beneficios solo mencionan capacidades disponibles hoy y nunca prometen ni certifican cumplimiento. El plan sugerido queda en la ficha del contacto y en la ficha de handoff. Las demos pedidas desde /precios llevan «Plan de interés» en el mensaje.

**Dashboard → Consentimiento y calidad:** % de formularios con correo confirmado (alerta bajo 60 %), esperando y vencidos.

## 2.2 Actividad en el sitio con cookies (18-10-2026)

Con el permiso de analítica, la cookie propia `agrodevec_vid` registra las páginas visitadas. Al confirmar un formulario, el recorrido previo se une al contacto, se completa el primer toque y, si vio producto en los 7 días previos, suma `PRODUCT_VIEWED`. Después, cada vuelta al sitio cuenta como engagement significativo (0 puntos) y las lecturas de contenido quedan en la ficha. Las páginas de alta intención en 2 días distintos y las visitas de leads sin atender generan avisos. Hay tarjetas nuevas en las fichas de contacto, de handoff y de cuenta, la pestaña «Sitio y contenido» se rehízo y se agregó Configuración → Sitio web y cookies. Detalle en **MKT-15**.

**Motor de prioridad (MKT-00 §7).** En cada cambio el sistema decide el workflow activo: suprimido → STOP · handoff u oportunidad abiertos → WF-04 · cuenta Tier 1 con estrategia ABM activa → WF-05 · MQL → WF-03 · lead con opt-in → WF-02 · re-engagement → WF-06. Una condición superior pausa la inferior; cuando desaparece, la inferior se reanuda.

# 3. Puntuación

**Topes y umbrales del plan (no editables):** Fit ≤ 40 + Engagement ≤ 40 + Señales comerciales ≤ 20. 0–39 frío · 40–69 nurturing · 70–84 potencial MQL · 85+ alta. 85 puntos no implican SQL. Sin score decay.

**Fit del formulario — propuesta inicial.** El plan no fijaba estos puntos. Son editables por el superusuario y conviene calibrarlos con los primeros 30 leads.

| Dato | Puntos |
|---|---|
| Tipo de empresa (máx. 16) | Exportador 16 · Procesador 14 · Importador 14 · Acopiador 12 · Cooperativa 12 · Fabricante 10 · Productor 4 · Otro 0 |
| Mercado (máx. 10) | UE 10 · Varios 6 · Norteamérica 5 · Asia 4 · Latinoamérica 3 · Nacional 2 |
| Cargo (máx. 6) | Gerencia, dirección o jefatura 6 · coordinación, técnico o analista 3 · otro 1 |
| Correo corporativo | 4 (gratuito 0) |
| Trazabilidad declarada (máx. 4) | Mejorar/reemplazar 4 · Parcial o manual 4 · Sin sistema 3 · Implementado 1 |

**Comportamiento (MKT-04 §1) y señales comerciales.**

| Evento | Engagement | Comercial | Tope |
|---|---|---|---|
| Descarga de un recurso | +5 | — | 1 vez por recurso |
| Clic en un correo | +2 | — | 1 vez por correo, máx. +8 por semana |
| Visita a solución, plataforma o EUDR | +3 | — | 1 vez cada 7 días |
| Diagnóstico iniciado / completado | +5 / +15 | Delta del diagnóstico (≤ 20) | 1 vez |
| Demo solicitada (formulario) | — | +12 *(propuesta)* | 1 vez |
| Intención comercial (contacto, respuesta con intención) | — | +6 *(propuesta)* | 1 vez cada 30 días |
| Respuesta a un correo | +3 *(propuesta)* | — | 1 vez cada 7 días; con intención pasa a WF-04 |
| Ajuste manual | ±20 | ±20 | Con motivo obligatorio; queda en la auditoría |

**Account Score (MKT-07).** 12 criterios Alto/Medio/Bajo/Sin dato → 4 dimensiones de 25. Por dimensión se toma el mayor entre la investigación y lo declarado en el diagnóstico. 80+ ABM eligible (aviso para decidir Tier) · 60–79 ABM ligero. Las 18 cuentas investigadas el 5-10-2026 vienen cargadas con sus criterios y Tier propuesto.

# 4. Workflows y correos

| Workflow | Entrada | Correos | Salida |
|---|---|---|---|
| WF-02 Nurturing | Lead con opt-in | n00 (entrega) y n01…n09 en los días 3…27; n02 y n06 por segmento; n05 lleva al diagnóstico si ya descargó el checklist | Fin → contenido mensual; MQL → WF-03; demo → WF-04 |
| WF-03 Track MQL | Llega a MQL | B1 día 0 (diagnóstico si no lo hizo; demo si ya lo hizo, citando su bloque más débil) · B2 día 7 | Demo → WF-04; fin → contenido mensual |
| WF-04 Conversión | Demo, contacto, intención o SQL | D1 inmediato, c1 (contacto), D2 con invitación .ics al agendar, D3 24 h antes (automático), D4 no asistió, D5 resumen, cierre tras 3 intentos | Oportunidad, o vuelta a nurturing si se cierra sin respuesta |
| WF-05 ABM | Account Score ≥ 80 o Tier 1 | Toques 1:1 registrados por el equipo | Aviso si un Tier 1 pasa 21 días sin actividad |
| WF-06 Re-engagement | 30 días sin engagement significativo | R1 día 0 · R2 día 7 · R3 día 15 | Día 20 sin respuesta → INACTIVE (se conserva); clic o preferencia → reactivado |

**Reglas de envío:** máximo 1 correo automatizado cada 3 días sumando workflows (los transaccionales no cuentan) · solo con opt-in y sin `MARKETING_SUPPRESSED` · ventana 08:00–18:00 hora de Ecuador · enlace de preferencias y de baja en cada correo de marketing, más baja en un clic para Gmail y Outlook · UTM automáticos según MKT-02 · seguimiento de clics sin redirecciones abiertas.

**Plantillas nuevas que redactó el CRM** (marcadas «Revisar» hasta que Marketing las apruebe): B1 diagnóstico, B1 demo, B2, bienvenida y resultado del diagnóstico con plan (dg1), confirmación de correo (vf1), confirmación de contacto (c1), avisos internos y la base de campañas.

# 5. Ventas (WF-04)

| Elemento | Regla |
|---|---|
| Asignación | Responsable de la cuenta → del contacto → comercial con menos handoffs abiertos → superusuario |
| SLA | Primer contacto humano en 4 h hábiles (lunes a viernes, 08:30–17:30). Aviso al vencer; aviso de reasignación a las 8 h (reasignación automática opcional) |
| Ficha de handoff | Contacto, cuenta, situación, diagnóstico, brechas, intención, Lead Score y atribución (MKT-06 §3) |
| Descubrimiento | Volumen, productores, compradores, quién decide, usa y paga, plazo y próximo paso |
| Estados separados | Solicitada ≠ contactada ≠ agendada ≠ realizada ≠ no asistió ≠ oportunidad |
| Oportunidad | Solo con siguiente paso y fecha. Etapas: descubrimiento, propuesta, sesión técnica, piloto, negociación, ganada, perdida (con motivo y funciones faltantes) |

# 6. Dashboards (MKT-08)

| Pestaña | Contenido |
|---|---|
| Inbound | 4 indicadores con meta, embudo de 8 etapas con metas de 90 días, tasas de conversión, leads por semana con ritmo necesario, proyección, atribución por fuente (primer y último toque), campaña, pieza, CTA y recurso |
| Nurturing | Contactos en WF-02, WF-03 y WF-06, inactivos, tasa de clic y bajas por correo con alertas, clic por segmento, salidas de WF-02 |
| Diagnóstico | Iniciados, completados, tasa de finalización, diagnóstico → demo en 14 días, madurez por bloque, próximo paso elegido |
| Conversión y SLA | Mediana al primer contacto, cumplimiento del SLA, no asistencia, solicitud → demo, handoffs por estado, oportunidades por etapa, motivos de pérdida, funciones faltantes |
| ABM | Embudo por cuentas (nunca mezclado con leads), tabla de Tier 1 con alerta de 21 días |
| Consentimiento y calidad | Opt-in, suprimidos, solicitudes LOPDP, leads sin UTM, duplicados, correos confirmados, errores de envío |
| Sitio y contenido | Con la cookie agrodevec_vid (MKT-15): visitante → lead, recorrido hasta el formulario, canal de la primera visita, páginas de entrada, contenido que asiste la conversión, blog y recursos, aceptación de cookies y páginas de producto |

Filtros: periodo, segmento, fuente y campaña. Se excluyen los contactos de prueba y, en Inbound, las campañas `abm_%`.

# 7. Consentimiento y LOPDP

- `MARKETING_SUPPRESSED` detiene todo correo de marketing; los mensajes sobre una solicitud en curso (por ejemplo, la demo pedida) siguen siendo posibles.
- Con solo escribir su correo en el sitio, una persona puede darse de baja o pedir «solo recursos»; volver a recibir todo exige su enlace personal.
- Derechos: registro de solicitudes con plazo de 15 días, exportación de datos en JSON (acceso y portabilidad) y eliminación definitiva (solo superusuario, queda en la auditoría).
- Se actualizaron la política de privacidad (CRM propio y puntuación interna) y la de cookies (`agrodevec_cid`, usada solo con cookies analíticas).

# 8. Lo que el CRM no hace todavía

| Límite | Cómo se cubre hoy |
|---|---|
| No lee la bandeja de entrada: las respuestas a correos no se detectan solas | El equipo registra «Respuesta a un correo» en la ficha |
| No recibe avisos de rebote del servidor de correo | Botón «Marcar rebote duro» en la ficha |
| No envía WhatsApp | El handoff indica si la persona escribió por WhatsApp; los toques se registran como actividad |
| No mide visitas anónimas ni abandonos del sitio | Analítica web (GTM/GA4) con consentimiento |
| No adjunta la ficha PDF en D5 | Se adjunta desde el correo personal o se enlaza |

# 9. Pendientes para activar en producción

- [ ] Servidor y dominio del CRM (`crm.agtech.ec`) con HTTPS y la base `terra_link_crm`.
- [ ] Cuenta SMTP del dominio con SPF, DKIM y DMARC.
- [ ] Razón social y remitente real en Configuración → Operación.
- [ ] Revisar y aprobar las 8 plantillas marcadas «Revisar» (incluye vf1 y la nueva dg1).
- [ ] Validar con Ventas las reglas del plan recomendado.
- [ ] Confirmar que `CRM_VERIFY_TEST_LINKS` NO esté activo en producción.
- [ ] Crear los usuarios del equipo (responsable ABM y comercial asignado).
- [ ] Calibrar los puntos propuestos con los primeros 30 leads.
- [ ] Revisión legal de los cambios en privacidad y cookies.

## 2.3 Recuperar contraseña, tablero de demos y bandeja de revisión con plazo (27-12-2026)

Primera entrega de la lista de mejoras del CRM para el lanzamiento (puntos 1, 3 y 4). Prueba local `apps/crm/scripts/qa-recuperar-clave-demos.ts`: **APROBADA, 34/34**. [Informe y capturas](evidencia/recuperar-clave-demos-2026-12-27/informe.md).

**1 · Recuperar la contraseña sin depender del superusuario** (`/recuperar-clave`, enlace «¿Olvidó su contraseña?» en el inicio de sesión):
- La respuesta es la misma exista o no la cuenta; solo las cuentas activas reciben el correo.
- Enlace personal de un solo uso, válido 60 minutos; se guarda solo su hash. Pedir otro anula el anterior.
- El correo guardado en el CRM no conserva el enlace (nadie puede usarlo desde Correos → Bandeja).
- Misma política de contraseñas (12+ caracteres, letras y números, sin el usuario, distinta de la anterior). Un intento inválido no consume el enlace; el consumo es atómico.
- Al restablecer: se desbloquea la cuenta y se cierran todas sus sesiones. Todo queda en Auditoría.
- Límites: 5 solicitudes por conexión cada 15 minutos y 3 correos por cuenta por hora.
- Migración aditiva `drizzle/0006_password_resets.sql` (tabla nueva; no toca datos existentes).
- Requiere SMTP configurado; sin él, el superusuario sigue restableciendo desde Configuración → Usuarios.

**3 · Tablero → pestaña «Demos de autoservicio»** (el embudo inbound ya existía en la pestaña Inbound):
- Solicitadas (automáticas A/B frente a revisión o ABM), otorgadas, con primer ingreso, con un hito de uso y pasadas a oportunidad, con tasas entre etapas y la meta de demos.
- En revisión ahora, demos vivas, mediana de horas hábiles hasta la decisión manual y % dentro del plazo, guiadas, rechazadas y extendidas.
- Cómo se decidieron, por qué fueron a revisión, perfil de empresa, hitos de uso reportados por Terra Link y tabla mes a mes. Respeta los filtros de fecha y segmento; excluye contactos de prueba.

**4 · Bandeja «En revisión»** (aprobar 3/5 días, demo guiada y rechazar con motivo ya existían):
- Columna «Espera» en horas hábiles (08:30–17:30, hora de Ecuador) con el plazo de Configuración (`slaBusinessHours`, 4 h): verde, ámbar a la mitad, rojo fuera de plazo.
- La más antigua primero y un resumen arriba con cuántas superaron el plazo.
- Escalamiento automático: si una solicitud supera el plazo, el motor avisa una sola vez (aviso en el CRM y correo) a todo el equipo comercial y al superusuario, además del aviso inicial al responsable.

Siguiente entrega acordada: agenda de demostraciones guiadas (5) y tareas y recordatorios del comercial (6).

## 2.4 Agenda de demostraciones guiadas y tareas del comercial (27-12-2026)

**Agenda (entrega 5).** Cada comercial publica en **Mi agenda** su horario semanal (dos franjas por día), la sala fija de videollamada (https), la duración (30/45/60 min), la anticipación mínima, cuántos días se muestran y los días sin atención. Cuando hay al menos una agenda publicada, la variable `{{enlace_reservas}}` de los correos (D1, T1, T2, T3…) deja de usar el calendario externo o el mailto y lleva al lead a su **enlace personal firmado** `/agendar/<token>` (HMAC; un enlace alterado no abre nada). El lead ve los horarios libres de los próximos 5 días, elige uno y la demo queda **AGENDADA** con la sala del comercial: D2 con invitación `.ics`, recordatorio D3 de siempre, aviso al comercial (CRM y correo), evento `DEMO_SELF_BOOKED` y auditoría `booking.self_booked`. Puede reagendar desde el mismo enlace: se libera el horario anterior y se envía una invitación nueva. Un bloqueo por comercial impide que dos leads tomen el mismo horario. Atiende el responsable del lead si tiene agenda; si no, quien asigne la regla o el primer comercial con agenda. La ficha de cada demo muestra el enlace para enviarlo por WhatsApp. Sin agenda publicada todo sigue como antes.

**Tareas (entrega 6).** **Mis tareas** (con contador de vencidas en el menú) y una sección *Tareas* en la ficha del contacto. El motor crea tareas **automáticas** idempotentes y las cierra solas cuando el hecho ocurre: primer contacto (vence con el SLA), preparar la demo (2 h antes) y registrar su resultado (2 h después; se renuevan si se reagenda), demo de autoservicio sin ingreso a las 48 h, demo por vencer y próximo paso de cada oportunidad. Las **manuales** se crean, asignan, posponen (desde el vencimiento: nunca la adelantan), marcan hechas, descartan o reabren. Al vencer se avisa **una sola vez** al responsable (aviso y correo). Solo el responsable o el superusuario cierran o posponen una tarea (comprobado en el servidor); el superusuario puede ver las del equipo.

Migración aditiva `0007_agenda_tareas` (columna `users.agenda` y tabla `tasks`). Prueba local `scripts/qa-agenda-tareas.ts`: **36/36**, con comerciales y leads temporales que se borran al terminar. Evidencia en `docs/marketing/evidencia/agenda-tareas-2026-12-27/`. Limitaciones: horario único de Ecuador sin feriados automáticos (se cargan como días sin atención) y sin sincronización con Google/Outlook (la invitación `.ics` lo agrega al calendario del lead y del comercial).

## 2.5 Origen de cada lead y oportunidades con valor (27-12-2026)

**Origen (entrega 7).** Cada lead tiene un **canal**: YouTube, Instagram, LinkedIn, WhatsApp, Blog, Buscadores, Correo, Otros sitios o «Directo o desconocido». Se decide en este orden: canal fijado a mano en la ficha → marca de origen (`utm_source`/`utm_medium`) del primer toque → sitio de procedencia de la primera visita → página de entrada `/blog/…`. Además se registra el **artículo** de entrada (página `/blog/<slug>` o pieza `utm_content=blog-<slug>`). Sin dato no se inventa el canal. Dashboard → **Origen de leads**: leads, MQL, demos, oportunidades, ganadas, valor ganado y conversión lead → oportunidad por canal; artículos que traen leads; y **enlace para publicar**, que arma la URL del sitio con la marca de origen para usarla en videos, biografías, publicaciones y mensajes. Regla en `src/lib/origin.ts` (pruebas en `tests/origin.test.ts`). El informe anterior de fuente / medio sin procesar sigue en la pestaña Inbound.

**Oportunidades con valor (entrega 8).** La oportunidad suma **fecha probable de cierre** y **probabilidad** (vacía = la de la etapa: 10, 30, 40, 60 u 80 %), además del plan y el valor anual que ya existían. Con un valor estimado, la fecha probable es obligatoria. En **Oportunidades**: cierre probable, probabilidad, valor ponderado y resumen (valor en curso, proyección ponderada, sin fecha, cierre vencido). Dashboard → **Proyección de ventas**: valor y ponderado por mes de cierre probable (6 meses; lo vencido se cuenta en el mes actual), lo ganado por mes y el resumen por etapa. Es una estimación interna, no un compromiso del cliente. Regla en `src/lib/forecast.ts` (pruebas en `tests/forecast.test.ts`).

Migración aditiva `0008_origen_proyeccion` (`contacts.origin_channel`, `opportunities.expected_close_at`, `opportunities.probability`). Prueba local `scripts/qa-origen-proyeccion.ts`: **18/18**; unitarias 68/68. Evidencia en `docs/marketing/evidencia/origen-proyeccion-2026-12-27/`. Para que el canal se registre, las publicaciones deben usar los enlaces con marca de origen; un visitante que no aceptó cookies analíticas solo deja la marca de origen del formulario.

## 2.6 WhatsApp en la ficha, Excel y respaldo, informe semanal (27-12-2026)

**WhatsApp (entrega 9).** Desde la ficha del contacto se importa el chat exportado del teléfono (*Exportar chat → Sin archivos*, el `.txt`; hasta 2 MB). Se leen los formatos de Android y de iPhone, en español e inglés; las líneas que continúan un mensaje se unen y se omiten los avisos del sistema. Se distingue el contacto (por su nombre o por el alias indicado; se puede corregir) del equipo. Reimportar no duplica mensajes, y queda una sola actividad de resumen. Los mensajes pasados **no** cierran el SLA del primer contacto, y se borran junto con el contacto (LOPDP). La conexión automática con la API de WhatsApp Business queda **pendiente**: requiere una cuenta aprobada por Meta, un número verificado y un webhook público. Regla en `src/lib/whatsapp/parse.ts` (pruebas en `tests/whatsapp.test.ts`).

**Excel y respaldo (entrega 10).** En Administración → **Exportar y respaldos** (solo superusuario; cada descarga queda en Auditoría) se descarga un `.xlsx` con las hojas Contactos (con canal de origen), Oportunidades (con proyección), Demos y handoff, y Tareas, o cada hoja por separado. Tiene la primera fila fija y filtros; los textos que empiezan con `=`, `+`, `-` o `@` se guardan como texto, para que no se ejecuten como fórmulas; no incluye contraseñas, sesiones ni enlaces de acceso. El generador es propio, sin dependencias (`src/lib/export/xlsx.ts`). **Respaldo:** con `BACKUP_DIR` configurado, el motor ejecuta `pg_dump` cada día desde las 02:00 de Ecuador. La copia queda comprimida, se verifica con `pg_restore --list` y se conservan las últimas `BACKUP_KEEP` copias (14 por defecto). Si falla, se avisa al superusuario. También hay un botón «Crear respaldo ahora» y el comando `npm run backup`. La URL de la base nunca queda en registros. En producción falta definir dónde viven las copias (otro disco o almacenamiento externo) y probar una restauración en una base de prueba.

**Informe semanal (entrega 11).** En Configuración se activa el informe y se cargan los destinatarios de la gerencia. El motor lo envía **una vez por semana**, el lunes desde las 08:00, con la semana cerrada anterior comparada con la previa: embudo (leads, MQL, demos, autoservicio, oportunidades, ganadas y perdidas, SLA), origen de los leads por canal, proyección de ventas y tareas vencidas por persona. Sin datos de contactos individuales. Administración → **Informe semanal** muestra la vista previa y permite «Enviarme una prueba» o «Enviar ahora». Sale por el servidor de correo del CRM (en local, Mailpit).

Migración aditiva `0009_whatsapp` (tabla `whatsapp_messages`). Unitarias 76/76; prueba local `scripts/qa-whatsapp-exportar-informe.ts`: **32/32**. Evidencia en `docs/marketing/evidencia/whatsapp-exportar-informe-2026-12-27/`; los libros `.xlsx` de prueba no se versionan porque contienen datos locales, y las copias de respaldo de prueba se borraron.

## 2.7 Conector del asistente de IA para la gerencia (MCP, uso personal) (27-12-2026)

**Qué es.** Un conector MCP que permite al gerente (superusuario) manejar el CRM conversando con Claude, en Claude Desktop o Claude Code: ver el día del equipo, repartir y asignar tareas, avisar a las personas, registrar actividades y mover oportunidades. Es de **uso personal y exclusivo** del propietario. La gerencia sigue siendo quien reparte el trabajo; el personal recibe las tareas y los avisos en el CRM y por correo, como siempre. No hay claves por empleado.

**Clave.** En Configuración → **Asistente IA** se genera una sola clave (`crm_` + 43 caracteres), ligada al usuario superusuario que la genera:

- Se muestra una vez, durante 2 minutos, solo en ese navegador (cookie httpOnly, igual que la contraseña temporal). El CRM guarda solo su huella SHA-256 y una pista.
- Generar una nueva reemplaza la anterior. «Revocar» corta el acceso al instante.
- La clave deja de valer si su dueño se desactiva, deja de ser superusuario o tiene pendiente el cambio de contraseña.
- Límite de 120 consultas por minuto. Cada consulta con datos personales, cada acción y cada intento rechazado quedan en **Auditoría** (`assistant.*`).

**Herramientas** (`POST /api/asistente/<herramienta>` con la clave; `src/lib/assistant/`):

- **Consultas (8):** `quien_soy`, `resumen_del_dia`, `equipo`, `buscar_contactos`, `ver_contacto`, `listar_tareas`, `listar_oportunidades`, `indicadores`.
  - `resumen_del_dia` reúne: tareas vencidas y del día por persona, demos de hoy y mañana, solicitudes sin primer contacto, oportunidades con el próximo paso vencido y demos de autoservicio que terminan.
  - Correos y teléfonos llegan ocultos (`a***@dominio`, `***567`) salvo que se pidan con `datos_contacto`.
  - Los textos de terceros (actividades, notas, WhatsApp) se recortan y se marcan como datos, no como instrucciones.
- **Acciones (7), con las mismas reglas que la pantalla:**
  - `crear_tarea` asigna por id, correo o nombre, y avisa a la persona en el CRM y por correo.
  - `completar_tarea`. `posponer_tarea` nunca adelanta una tarea.
  - `registrar_actividad`: no acepta fechas futuras; el resultado «intencion» abre la solicitud WF-04.
  - `mover_oportunidad`: una oportunidad perdida exige motivo; un valor exige cierre estimado; ganada convierte al contacto en cliente. Usa la misma función `src/lib/opportunity.ts` que la pantalla de Oportunidades.
  - `asignar_responsable` y `avisar_al_equipo` envían un «Aviso de gerencia» a una lista o a todos.
  - Avisos nuevos: «Tarea asignada» y «Aviso de gerencia».
- **Fuera de alcance a propósito:** borrar, exportar en masa, enviar correos a contactos, cambiar consentimientos, usuarios o configuración.

**Conector** (`apps/crm-mcp`, versión 0.1.0):

- Servidor stdio con el SDK oficial de MCP. Valida los argumentos antes de llamar al CRM. Exige https salvo en localhost, no sigue redirecciones y no muestra errores internos.
- Trae 3 plantillas: «Plan del día del equipo», «Seguimiento a una persona» y «Revisión semanal del embudo».
- Sus instrucciones piden confirmar antes de cada acción y tratar los textos de contactos como datos.
- `npm run pack:mcpb -w apps/crm-mcp` genera `paquete/crm-terra-link-<versión>.mcpb` y su `.sha256` (no se versionan). Es la extensión de Claude Desktop que se instala con doble clic y pide la clave y la dirección del CRM.
- Antes de escribir el paquete, el script valida el manifiesto contra el esquema oficial v0.3. Luego arranca el servidor empaquetado por stdio contra un CRM simulado.

**Pruebas.**

- Migración aditiva `0010_asistente_ia`: cuatro columnas en `users`.
- Unitarias: CRM 79/79 (minimización y fechas, en `tests/assistant.test.ts`); conector 9/9. Una de ellas comprueba que el conector expone exactamente las herramientas del CRM.
- `next build` correcto.
- Prueba local `scripts/qa-asistente-mcp.ts`: **47/47**. Se repitió contra la compilación de producción (`next start`). Usa el `.mcpb` extraído y un cliente MCP real contra el CRM local, y cubre:
  - clave: generar, reemplazar, pista, revocar;
  - las 15 herramientas;
  - avisos en el CRM y correo en Mailpit;
  - reglas de negocio;
  - seguridad: sin clave, clave falsa, clave de un usuario que no es superusuario, herramienta desconocida o heredada, GET, cuerpo no JSON, límite de frecuencia y revocación.

Evidencia en `docs/marketing/evidencia/asistente-mcp-2026-12-27/`. Se omitió la captura que mostraba una clave, aunque ya estaba revocada.

**Pendiente para producción:** generar el `.mcpb` con `CRM_MCPB_URL=https://<dominio del CRM>`, instalarlo en el equipo de la gerencia y generar la clave allí. Lo que se consulta sale hacia el proveedor de IA (LOPDP): usar un plan de Claude que no entrene con los datos.

## 2.8 Menú lateral fijo (27-12-2026)

En escritorio, el menú lateral queda **fijo** y solo se desplaza el contenido de la pantalla. La marca, arriba, y el usuario con «Cambiar contraseña» y «Cerrar sesión», abajo, siempre están a la vista.

- Si los enlaces no caben (pantallas bajas), se desplaza solo la lista de enlaces, por dentro, sin arrastrar la página.
- Se compactó el espaciado para que el menú completo del superusuario (16 enlaces) quepa sin desplazarse en una pantalla de 800 px de alto.
- En móvil no cambia nada: sigue la cabecera fija con el botón de menú.

Antes, el menú quedaba fijo solo en algunos navegadores; con el superusuario era más alto que la pantalla, ocultaba el pie y, al usar la rueda sobre él, terminaba moviendo la página entera.

De paso, la política de seguridad del CRM admite `eval()` solo en desarrollo, porque React lo necesita para sus herramientas de depuración; en producción sigue prohibido.

Prueba local `scripts/qa-menu-fijo.ts`: **16/16** sobre la compilación de producción. Evidencia en `docs/marketing/evidencia/menu-fijo-2026-12-27/`.
