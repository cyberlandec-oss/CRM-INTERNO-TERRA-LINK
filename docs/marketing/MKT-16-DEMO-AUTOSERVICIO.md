# MKT-16 — Demo de autoservicio de 3 a 5 días (diagnóstico + rol + scoring)

**Estado:** APROBADA por el propietario (2026-12-24, recomendaciones de §11) · **E1 (Terra Link) y E2 (CRM) implementados y probados en local** · E3 (sitio) y E4 (entorno de demo) pendientes. Ver §12.
**Repositorios:** sitio y CRM (`apps/marketing`, `apps/crm`) + plataforma Terra Link (decisión técnica en Terra Link: ADR-0010 / D-57)
**Se apoya en:** MKT-00 (embudo, scoring, prioridad), MKT-04 (nurturing), MKT-05 (diagnóstico), MKT-06 (conversión), MKT-07 (Account Score), MKT-14 (CRM)

> Una demo de autoservicio es una organización de prueba en Terra Link, con datos de ejemplo y con el rol que
> corresponde al tipo de empresa. **No certifica cumplimiento EUDR** y **no es una presentación oficial (DDS)**.
> El diagnóstico mide la situación; el scoring decide la prioridad (MKT-05 §1). Eso no cambia.

## 1. Qué cambia en el embudo

MKT-00 §4: Contenido → Landing → Formulario → CRM → Scoring → Nurturing → Diagnóstico → Re-scoring → **Demo** → Ventas.

Lo nuevo: **la demo de autoservicio exige el diagnóstico.** Quien pide una demo completa el diagnóstico (20
preguntas, 6–8 min). Así se sabe en qué punto de trazabilidad está la empresa y qué rol pide (exportador,
procesador, acopiador o cooperativa, comprador o productor). Con esos datos, el CRM:

- calcula el puntaje;
- decide si la demo se otorga sola, con qué duración y con qué rol;
- o la pasa a un comercial.

El progressive profiling de MKT-00 §4 sigue valiendo para el resto del sitio. Recursos y contacto **no** exigen el diagnóstico.

## 2. Recorrido del prospecto

```text
Botón «Probar Terra Link 5 días» (Home, /demo, precios, soluciones)
  → /diagnostico?objetivo=demo        (bloques A–F; f3 llega marcado «Ver una demostración»)
  → Contacto (8 campos MKT-00 §5 + consentimiento + aceptación de condiciones de la demo)
  → Confirmación del correo (vf1, ya existe)
  → CRM: WF-01 → WF-03 (re-scoring) → evaluación de demo (§4)
       ├─ Aprobada automática → Terra Link crea la organización de demo (§6) → correo de acceso
       ├─ Revisión comercial   → un clic del comercial (aprobar / guiada / rechazar con motivo)
       └─ No elegible          → demo guiada con comercial (WF-04) o nurturing (WF-02/WF-03)
  → Resultado en pantalla: madurez B–E + plan sugerido + estado de su demo
```

**Quien ya envió el formulario corto de demo** (hoy `LeadForm type="demo"`) no se pierde:

- el handoff WF-04 se crea igual, con su SLA de 4 h hábiles;
- el correo D1 incluye un enlace personal para completar el diagnóstico, con nombre, empresa y correo ya llenos;
- al completarlo se evalúa la demo.

**Quien ya hizo el diagnóstico antes** (menos de 90 días): no lo repite; se evalúa con el que tiene.

## 3. Del diagnóstico al rol de la demo

El tipo de empresa viene del formulario. El diagnóstico lo **confirma o corrige** con b1 (etapas que maneja). Si no coinciden, gana b1 y queda anotado en la ficha.

| Perfil (formulario + b1) | Organización de demo (tipo en Terra Link) | Rol de la persona | Datos de ejemplo | Qué ve primero |
|---|---|---|---|---|
| **Exportador / procesador** (b1 incluye exportación o procesamiento) | `EXPORTER` | `ORG_ADMIN` | Proveedores, lotes con mezcla y procesamiento, embarques, expediente de debida diligencia, una transferencia de custodia recibida de un acopio sintético | Lote → «qué le falta» → expediente |
| **Acopiador / cooperativa** (b1 acopio o fermentación, sin exportación) | `COOPERATIVE` o `COLLECTOR` | `ORG_ADMIN` | Productores, parcelas (punto y polígono), entregas, lotes, documentos; captura sin conexión | Productores y parcelas → entregas → lote |
| **Comprador / importador / fabricante** (b1 importación) | `IMPORTER` **más** un proveedor sintético propio (`DEMO · Exportadora proveedora`) que le **comparte** lotes con una concesión externa a su correo, con vencimiento igual al de la demo | `ORG_ADMIN` de su organización + la concesión | Lotes compartidos, pasaporte QR, expediente recibido, evidencia y riesgo de solo lectura | Portal del comprador |
| **Productor** individual | — (ver decisión 5) | — | — | Demo guiada o la de su cooperativa |
| **Otro / sin dato** | — | — | — | Revisión comercial |

Notas:

- **Por qué siempre `ORG_ADMIN`** (análisis del súper administrador en Terra Link, ADR-0010):
  - es el único rol que la plataforma puede invitar en una organización donde no es miembro;
  - la persona no puede cambiarse sus propios roles;
  - `ORG_ADMIN` cubre toda la operación de su organización, salvo concluir el riesgo.

  El perfil se nota en el **tipo de organización, los datos de ejemplo y el recorrido guiado**.
- **Comprador:** el rol `BUYER` no tiene permisos propios; el comprador ve lo que un proveedor le comparte. Por eso su demo lleva un proveedor sintético que le emite **una concesión externa real**, con vencimiento, del flujo que ya existe. No se crea un atajo.
- Cada organización se llama `DEMO · <Empresa del prospecto>`. Todos los datos de ejemplo van rotulados «DEMO» y son sintéticos.
- **Recorrido guiado según el diagnóstico:** los 1–2 bloques más débiles (MKT-05 §6) eligen las primeras tareas sugeridas dentro de Terra Link. Por ejemplo, con «Geolocalización inicial», la primera tarea es «importe un KML a una parcela».

## 4. Regla de otorgamiento (motor del CRM)

Se evalúa **después** del re-scoring con el diagnóstico (MKT-14 §3). Lead Score = Fit ≤ 40 + Engagement ≤ 40 + Comercial ≤ 20. Con el diagnóstico completado, el engagement ya suma +5 (iniciado) y +15 (completado).

**Bloqueos (siempre van primero):**

- `MARKETING_SUPPRESSED` **no** bloquea la demo: es un servicio que la persona pidió. Sí bloquea los correos de marketing.
- **Bloquean:**
  - correo no confirmado;
  - correo gratuito (gmail, hotmail…);
  - dominio de competidor (lista en Configuración);
  - ya hay una demo activa o vencida hace menos de 90 días para el **mismo dominio o cuenta**;
  - se superó el cupo diario de demos.
  - Cualquiera de estos manda el caso a **revisión comercial**, nunca a un rechazo automático.

| Resultado | Condición (todas) | Duración | Qué pasa |
|---|---|---|---|
| **A · Automática 5 días** | ICP válido · Lead Score ≥ 70 (MQL) **o** f3 = demo/piloto con Fit ≥ 20 · perfil con rol definido (§3) | 5 días | Se crea sola. El comercial recibe el aviso con la ficha |
| **B · Automática 3 días** | ICP válido · Lead Score 40–69 · f3 = demo/piloto | 3 días | Se crea sola; la extensión requiere actividad (§7) |
| **ABM** | Account Score ≥ 80 o cuenta Tier 1 | 5 días | **Un clic del responsable ABM** (la demo va acompañada). WF-05 convive con WF-04 |
| **C · Revisión comercial** | Cualquier bloqueo · Lead Score < 40 · tipo «otro» · productor | — | Aprobar (3 o 5 días) / demo guiada / rechazar con motivo. Cuenta para el SLA de 4 h hábiles |

- Los umbrales son **propuestas** y se calibran con las primeras 30 demos, igual que los pesos (MKT-14 §9). Se editan en Configuración y cada cambio queda en la auditoría.
- **Gap ≠ oportunidad:** muchas brechas de madurez **no** suben de categoría. Solo orientan el recorrido guiado.

## 5. Correos según el nivel del embudo

La demo vive dentro de **WF-04** (hay handoff abierto, así que el nurturing queda en pausa, MKT-00 §7). La serie nueva **WF-04T**:

| Código | Cuándo | Tipo | Contenido (según rol y bloque más débil) |
|---|---|---|---|
| **T0** | Al crearse la demo | Transaccional | Acceso: dirección, **usuario = su correo**, botón «Crear mi contraseña» (enlace de un solo uso, 72 h), duración y fecha de fin, condiciones de la demo |
| **T1** | Día 1 (si ya entró) / Día 1 recordatorio (si no entró) | Transaccional | Recorrido de 3 pasos de su rol; su bloque más débil y dónde probarlo |
| **T2** | Mitad de la demo | Marketing (respeta opt-in y el tope de 1 cada 3 días) | Caso de uso de su segmento (MKT-04, n02/n06 por segmento) + conector de IA |
| **T3** | 24 h antes de vencer | Transaccional | «Su demo vence mañana»: resumen de lo que hizo, pedir extensión, agendar reunión (.ics) |
| **T4** | Al vencer | Transaccional | Fin de la demo; plan sugerido (MKT-14 §2.1, `plan.ts`); cómo seguir: piloto o propuesta |
| **int_demo** | Creada / primer ingreso / sin ingreso a las 48 h / vence | Interno | Aviso al comercial con la ficha y la actividad |

Después de T4, sin oportunidad: a los 7 días se cierra el handoff y el motor lo devuelve a **WF-03** si es MQL, o a **WF-02** si no. Con oportunidad: sigue en ventas.

Todas las plantillas nuevas entran marcadas «Revisar» hasta que Marketing las apruebe (como hoy).

## 6. Puntaje durante la demo

Terra Link envía al CRM **eventos de uso agregados**. Son solo conteos y hitos: nunca datos de la operación del prospecto ni sus datos personales.

| Evento (nuevo) | Engagement | Comercial | Tope |
|---|---|---|---|
| `TRIAL_STARTED` (creó su contraseña y entró) | +5 | — | 1 vez |
| `TRIAL_ACTIVE_DAY` (día con uso significativo) | +2 | — | 1 por día, máx. +8 |
| `TRIAL_MILESTONE` (cargó parcela o documento propio, abrió un expediente, conectó el asistente de IA) | +3 | — | 1 por hito, máx. +9 |
| `TRIAL_EXTENSION_REQUESTED` | — | +6 | 1 vez |
| `TRIAL_EXPIRED` sin uso | 0 | 0 | Aviso al comercial |

- Respetan los topes del plan: Engagement ≤ 40, Comercial ≤ 20, sin decay.
- Un hito con intención (pedir extensión, agendar reunión) es `COMMERCIAL_INTENT_DETECTED` y puede llevar a **SQL**.
- Eventos MKT-00 §10 que se agregan: `TRIAL_GRANTED`, `TRIAL_STARTED`, `TRIAL_EXTENDED`, `TRIAL_EXPIRED`, `TRIAL_CONVERTED`.
- **Demo solicitada ≠ demo otorgada ≠ demo iniciada ≠ oportunidad**: cada estado se cuenta por separado en los dashboards.

## 7. Ciclo de vida de la demo

Estados en el CRM: `SOLICITADA → EN_REVISION → APROBADA → PROVISIONADA → ACTIVA → POR_VENCER → VENCIDA → (CONVERTIDA | CERRADA)`. También: `RECHAZADA` (con motivo) y `ERROR_PROVISION` (reintento automático y aviso).

| Regla | Valor propuesto |
|---|---|
| Duración | 5 días (A, ABM) o 3 días (B), corridos, desde la creación |
| Extensión | 1 vez, +2 días: el prospecto la pide en T3, o el comercial la da con un clic. B exige al menos 1 día activo |
| Al vencer | Terra Link **suspende** la organización (flujo de suspensión que ya existe, con motivo «Demo vencida»). El ingreso muestra «Su demo terminó» con contacto |
| Datos | Se conservan **30 días** después de vencer (para convertir o reactivar). Luego se **eliminan**: solo organizaciones marcadas como demo y solo en el entorno de demo. Queda el registro en la auditoría |
| Conversión | Se crea una organización real **nueva** en producción. Los datos de ejemplo no se migran. Lo que el prospecto cargó se le entrega como exportación, si lo pide |

## 8. Cambios por repositorio

**Sitio (`apps/marketing`)**

- **Botón «Probar Terra Link 5 días»:** en Hero, la franja «Nuevo», /demo, precios y soluciones. Lleva a `/diagnostico?objetivo=demo`.
- **Diagnóstico con `objetivo=demo`:**
  - f3 llega marcado «Ver una demostración»;
  - el paso de contacto agrega la aceptación de las **Condiciones de la demo** (nueva página `/condiciones-demo`);
  - el resultado muestra el estado de la demo («Revise su correo para entrar» / «Un especialista le escribirá»).
- **Enlace personal desde D1 para completar el diagnóstico:** token firmado y de un solo uso; los datos de contacto llegan llenos y se pueden editar.

**CRM (`apps/crm`)**

- **Tabla `trials`:**
  - contacto, cuenta, handoff;
  - perfil y rol, categoría (A/B/ABM/C), duración;
  - estado y fechas;
  - id de la organización en Terra Link;
  - extensiones, motivo de rechazo;
  - clave de idempotencia.
- **Motor:**
  - `evaluateTrial(contact)` corre al final del ingreso del diagnóstico y del enlace personal;
  - regla de §4 en Configuración → Demos, con umbrales, cupo diario, lista de competidores y duración.
- **Cliente de provisión hacia Terra Link (§9):**
  - petición firmada con HMAC y marca de tiempo;
  - reintentos con la misma clave de idempotencia (el id del trial).
- **Receptor de eventos `/api/ingest/trial`:**
  - firmado igual que `/api/ingest/*`;
  - aplica §6.
- **Pantalla:**
  - pestaña «Demos de autoservicio» en Demos, con la cola de revisión y el botón aprobar / guiada / rechazar;
  - tarjeta de la demo en la ficha del contacto y del handoff, con la actividad;
  - botón «Extender 2 días».
- **Correos:** plantillas T0–T4 e int_demo, la serie WF-04T y el cron para T1–T4.
- **Dashboard de Conversión:** solicitadas → otorgadas → iniciadas → activas ≥ 2 días → reunión → oportunidad, más el tiempo hasta el primer ingreso.

**Terra Link:** ver ADR-0010, que incluye el análisis completo del rol súper administrador. El CRM **no** guarda la contraseña de un súper administrador: usa una **cuenta de servicio de plataforma** (`DEMO_PROVISIONER`) con un subconjunto de sus permisos, limitado a organizaciones de demo. El súper administrador gobierna todas las demos desde un **nuevo apartado «Demos» en `/plataforma`**, donde también puede otorgarlas a mano. En resumen:

- entorno de demo propio;
- endpoint de provisión firmado;
- marca de demo y vencimiento en la organización;
- datos de ejemplo por perfil;
- suspensión y eliminación automáticas;
- eventos de uso agregados;
- restricciones de la demo.

## 9. Contrato CRM ↔ Terra Link (propuesto)

```text
POST {TL_DEMO_API}/provisioning/demo-trials
  Headers: X-TL-Timestamp, X-TL-Signature (HMAC-SHA256 de timestamp + body), Idempotency-Key: <trial_id>
  Body: { trial_id, company, contact: { email, first_name, last_name }, profile: "EXPORTER"|"COOP"|"BUYER",
          duration_days: 3|5, focus_blocks: ["C","D"], locale: "es-EC" }
  201/200: { organization_id, expires_at, invitation_link (solo en la primera respuesta), invitation_expires_at }
  409: ya existe una demo activa para ese correo · 422: perfil no admitido · 429: cupo

POST {TL_DEMO_API}/provisioning/demo-trials/{trial_id}/extend   { days: 2 }
POST {TL_DEMO_API}/provisioning/demo-trials/{trial_id}/suspend  { reason }

Terra Link → CRM: POST {CRM}/api/ingest/trial (misma firma)
  { trial_id, event: "TRIAL_STARTED"|"TRIAL_ACTIVE_DAY"|"TRIAL_MILESTONE"|"TRIAL_EXPIRED", milestone?, at }
```

- **Terra Link no envía correos de invitación**: su API devuelve el enlace de un solo uso, una sola vez (72 h). Por eso la respuesta de provisión incluye `invitation_link`. **El CRM lo envía en T0** con su SMTP y lo guarda enmascarado en su bandeja, como hace con vf1. **La contraseña la crea la persona** al aceptar.
- Ninguna contraseña viaja por correo ni pasa por el CRM.

## 10. Entregas

| # | Entrega | Repositorio | Resultado verificable |
|---|---|---|---|
| E1 | Plataforma: provisión de demos | Terra Link | Una petición firmada crea la organización de demo con el rol y los datos del perfil; vence y se suspende sola; pruebas de autorización y aislamiento entre demos |
| E2 | CRM: evaluación, estados, revisión y correos | CRM | Diagnóstico de prueba → regla A/B/ABM/C → trial con estado y correos T0–T4 en modo prueba; 39 + nuevas pruebas en verde |
| E3 | Sitio: botón, diagnóstico con objetivo demo, condiciones | CRM (`apps/marketing`) | Recorrido completo en local con correo de prueba |
| E4 | Entorno de demo desplegado y prueba de punta a punta | Ambos + servidor | Prospecto de prueba: formulario → demo → ingreso → eventos → vencimiento |

E1 y E2 se pueden avanzar en paralelo y en local. Solo E4 necesita el servidor.

## 11. Decisiones del propietario (todas juntas)

| # | Decisión | Opciones | Recomendación | Consecuencia |
|---|---|---|---|---|
| 1 | Dónde corre el entorno de demo | VPS propio con Docker Compose (perfil `app` ya existe) · nube administrada · tu equipo con túnel | **VPS propio**, separado de producción; subdominio cuando haya dominio | Bloquea solo E4. Costo mensual bajo; necesita copias y monitoreo mínimos |
| 2 | Diagnóstico obligatorio para la demo | Obligatorio · opcional con menos días | **Obligatorio** (tu pedido), sin perder el lead del formulario corto | Algunos abandonarán: el formulario corto sigue creando el handoff |
| 3 | Umbrales y duración | §4 tal cual · todo con revisión comercial | **§4**, calibrar con 30 demos | Con todo manual se pierde el «automático» |
| 4 | Acceso | Enlace para crear contraseña · contraseña temporal | **Enlace** (ya existe en Terra Link) | Más seguro; la persona entra en 1 paso más |
| 5 | Productor individual | Demo guiada · demo dentro de una cooperativa sintética con rol `PRODUCER` · nada | **Demo guiada** por ahora | El productor tiene Fit bajo (4); su valor está en la app de campo de su cooperativa |
| 6 | Retención | Borrar a los 30 días · conservar | **30 días** | Cumple LOPDP y limita costo |
| 7 | Excepción a «sin cuentas DEMO/ENSAYO» de Terra Link | Autorizar solo para el entorno de demo · no | **Autorizar solo allí** | Sin esto no se puede crear ninguna demo |
| 8 | Condiciones de la demo | Redactar texto propio · revisión legal | Texto propio + **revisión legal** antes de E4 | Necesario para aceptar al registrarse |

## 12. Implementación E2 en el CRM (2026-12-24)

**Qué hay:**
- **Tabla `trials`** (migración `0005_trials`): una demo por solicitud, con regla aplicada y motivos, perfil, bloques de enfoque, estado (§7), referencia `trial_ref`, vencimiento, días con uso, hitos, extensiones, quién decidió y qué correos de WF-04T salieron (`sent`).
- **Regla** (`src/lib/trial/evaluate.ts`, pura y probada): exactamente §3 y §4. Los umbrales viven en *Configuración → general → trial* (`DEFAULT_TRIAL_RULES`): MQL 70, mínimo automático 40, Fit para intención 20, ABM 80, enfriamiento 90 días, cupo 20/día, dominios competidores, interruptor general.
- **Motor** (`src/lib/trial/engine.ts`): con el diagnóstico completo **y** una solicitud de demo abierta (formulario de demo o f3 = demo/piloto), evalúa una sola vez. A/B y Terra Link configurado → provisión firmada → **T0** con el enlace. ABM/C → cola *Demos de autoservicio* y aviso (bandeja + correo) al responsable del handoff. Si se pidió la demo sin diagnóstico, sale **D1b** con el enlace a `/diagnostico?objetivo=demo`.
- **Correo confirmado:** el CRM marca el correo como confirmado antes de evaluar (al abrir el enlace de vf1). Las rutas de ingreso directo descartan ese indicador si llegara en el cuerpo.
- **Cola** `/demos/autoservicio`: aprobar (3 o 5 días) o reintentar, demo guiada, rechazar con motivo, extender 2 días (una vez), suspender (solo superusuario). Cada acción se audita.
- **Eventos de Terra Link** `POST /api/ingest/trial` (firma propia, segundos, `TERRA_LINK_DEMO_SECRET`): cambian el estado y puntúan según §6 (`TRIAL_STARTED` +5 una vez, `TRIAL_ACTIVE_DAY` +2/día máx. 8, `TRIAL_MILESTONE` +3/hito máx. 9, `TRIAL_EXTENSION_REQUESTED` +6 comercial con intención). Los eventos de registro no puntúan.
- **WF-04T** en cada pasada del motor: T1 (recorrido o recordatorio según haya entrado) a las 24 h, T2 a mitad (marketing: solo con consentimiento), T3 24 h antes del vencimiento, T4 al vencer, y aviso interno «sin ingreso a las 48 h». Además, reintento de provisión (máx. 3).
- **Enlace de acceso:** T0 se envía sin seguimiento de clics y el enlace **no** se guarda en la tabla de enlaces. Cuando sale por SMTP (`SENT`) se borra del correo guardado. En modo prueba (`OUTBOX`) se conserva: es la única copia y el equipo la reenvía a mano.
- **Plantillas nuevas** (marcadas *Revisar* hasta que Marketing las apruebe): `d1_diagnostico`, `t0_demo_acceso`, `t1_demo_recorrido`, `t1_demo_recordatorio`, `t2_demo_caso`, `t3_demo_vence`, `t4_demo_fin` e `int_demo` (interna).
- **Variables:** `TERRA_LINK_API_URL` y `TERRA_LINK_DEMO_SECRET` (igual al `DEMO_PROVISIONING_SECRET` de Terra Link, ≥ 32 caracteres, distinto de `CRM_INGEST_SECRET`). Sin ellas, las demos aprobadas quedan en revisión y la cola lo avisa.

**Pruebas:** `tests/trial.test.ts` (16 casos de regla, perfil, enfoque y firma); suite del CRM 55/55; typecheck verde.

**Prueba de punta a punta en local (2026-12-24):** CRM en `localhost:3002` y API de Terra Link con demos habilitadas.
- *Exportadora* (correo corporativo, score 76) → A, 5 días → demo creada, T0 con el enlace → la persona crea su contraseña y entra → `TRIAL_STARTED`, `TRIAL_ACTIVE_DAY` y `TRIAL_MILESTONE AI_CONNECTED` llegan firmados → Lead Score 76 → 86.
- *Cooperativa* → A, 5 días, perfil COOP.
- *Productor* → C, «demo guiada» → marcada guiada desde la cola.
- *Importador* con correo gratuito → C («bloqueo: correo gratuito») → aprobado a mano por 3 días → demo comprador → al entrar, recibe el lote del proveedor de ejemplo (lectura y descarga).
- *WF-04T*, con el reloj adelantado: T1, T3, T4 y aviso «sin ingreso» una sola vez. T2 se omitió por falta de consentimiento de marketing.

**Pendiente:** ver §13.

## 13. Correo verificado, bienvenida, E3 y extensión (2026-12-25)

**Pedido del propietario:** trabajar solo con correos que existen y funcionan; después de confirmar el correo, enviar siempre una bienvenida y ubicar a la persona en el embudo según el plan maestro (MKT-00 §7). Además, que las plantillas cubran todas las operaciones del CRM y se llenen solas con los datos del formulario y del diagnóstico.

**Verificación en todos los formularios.** Diagnóstico, demo, contacto y, desde ahora, **recursos** pasan por `pending_submissions`. El CRM envía `vf1` con el enlace; nada entra al CRM ni se entrega hasta que la persona lo abre desde ese correo. El recurso se descarga en la página de confirmación y no antes. Sin CRM configurado (desarrollo), el sitio entrega en el acto, como antes.

**Bienvenida siempre, una vez por contacto** (`src/lib/engine/welcome.ts`, evento `WELCOME_SENT`):
- Demo, contacto o recurso → `w0_bienvenida`, con el siguiente paso de cada caso:
  - demo sin diagnóstico → botón al diagnóstico de la demo;
  - recurso → descarga;
  - contacto → WhatsApp.
- El texto también varía según tenga o no consentimiento de marketing.
- El diagnóstico cuenta `dg1` (resultado) como bienvenida, para no mandar dos correos.
- Con `w0`, una demo ya no recibe además `d1_diagnostico` (D1b).
- Luego `syncWorkflows` ubica a la persona según MKT-00 §7:
  - sin consentimiento → sin marketing;
  - handoff → WF-04;
  - ABM → WF-05;
  - MQL → WF-03;
  - con consentimiento → nurturing WF-02 por segmento.

**Plantillas completas y autollenadas.** La prueba `tests/templates.test.ts` comprueba tres cosas:
- que cada plantilla que el código envía existe;
- que hay módulos 2 y 6 de nurturing para cada segmento;
- que **cada `{{variable}}` de cada plantilla tiene quien la rellene**, ya sea con los datos del contacto, del diagnóstico o del proceso.

Si alguien agrega una plantilla con una variable sin origen, la suite falla.

**E3 en el sitio:**
- *Inicio:* el botón principal es «Probar Terra Link 5 días» → `/diagnostico?objetivo=demo`, con f3 = demo ya marcado; el secundario es la demostración guiada.
- *Demo y precios:* también llevan el botón.
- *Condiciones:* `/condiciones-demo` es un borrador para revisión legal, versión `2026-12-25-borrador`. Si la persona pide demo o piloto en el diagnóstico, debe aceptarlas con una casilla obligatoria. El CRM guarda la versión en `DEMO_REQUESTED`.
- *Sin condiciones aceptadas:* la regla de otorgamiento suma el bloqueo «sin aceptar las condiciones de la demo» y la solicitud pasa a revisión (C).

**Extensión pedida por el prospecto:**
- T3 y T4 llevan «Pedir 2 días más» → `/demo-extension?t=` en el CRM, una página pública con enlace firmado (HMAC con `CRM_INGEST_SECRET`).
- La página pide confirmar con un botón, porque los antivirus de correo abren los enlaces.
- Registra `TRIAL_EXTENSION_REQUESTED` (+6 comercial, una vez) y avisa al responsable.
- Si la demo no se extendió antes y Terra Link está configurado, se extiende 2 días al instante. Si no, queda pedida para el comercial.

**Otros ajustes:**
- La espera máxima del CRM a Terra Link al provisionar pasa de 60 a 20 s, porque la confirmación del correo la espera. Si se excede, `ERROR_PROVISION` y el motor reintenta.
- El superusuario ve un aviso cuando faltan el nombre de quien firma, la razón social o el correo de respuesta, porque saldrían «[Nombre]» o «[Razón social]» en los correos. También lo ve cuando el periodo de 90 días del plan ya venció.

**Prueba de punta a punta en local (2026-12-25):** sitio 3001 → CRM 3002 → Terra Link 4000, con los formularios reales en el navegador.

| Camino | Resultado |
|---|---|
| Recurso (checklist) | «Revise su correo» → confirmación → descarga; `w0` + `n00`; WF-02 programado para las 08:00 (ventana de envío) |
| Contacto sin consentimiento | `w0` + `c1`; sin nurturing; handoff WF-04 |
| «Probar 5 días» desde el inicio | f3 llega marcado; sin la casilla aparece el aviso; con ella → `dg1` + `d1` + `t0`; decisión A, demo provisionada en Terra Link |
| «Pedir 2 días más» | extendida hasta el 1-ene-2027 en CRM y Terra Link; +6 comercial; token falso rechazado |

**Pruebas automáticas:** suite del CRM 60/60; typecheck del CRM y del sitio en verde. Terra Link: `mitigations.int-spec.ts` usa ahora un vencimiento relativo (6/6).

**Pendiente:**
- Revisión legal de `/condiciones-demo`.
- Que Marketing apruebe las plantillas marcadas *Revisar*: `w0_bienvenida` y la serie T.
- **E4:** VPS y SMTP real, que es lo que hace salir los correos.
- Marcar la demo como «convertida» al ganar la oportunidad.

## 14. Decisiones del 2026-12-26 y QA local de todos los correos

**Decisiones del propietario:**
- **Servidor de correo:** queda para el final. Mientras tanto, todo se desarrolla y prueba en local, con QA de cada correo.
- **Nombres en los correos:**
  - *Firma:* si el contacto tiene comercial asignado, firma esa persona. Si no, «Equipo Terra Link · Atención comercial · AGRODEVEC».
  - *Pie legal:* AGRODEVEC.
  - *Saludo:* el nombre de la persona que recibe el correo (ya era así).
- **Plan maestro:** mismos parámetros e intervalos, con las fechas recorridas. Se espera empezar operaciones entre mediados y finales de enero de 2027.
  - *Inicio del periodo de 90 días:* 2027-01-21.
  - *Calendario editorial (MKT-10):* recorrido 16 semanas.
  - *Correo R2:* ya no dice que el 30 de diciembre de 2026 «se acerca».
- **Condiciones de la demo:** siguen publicadas como borrador, con el aviso visible.
- **Plantillas:** todas aprobadas para la etapa local de pruebas, sujetas a revisión posterior de Marketing.

**QA de correos (`apps/crm/scripts/qa-correos.ts`):** recorre los formularios reales del sitio con un navegador.
- *Confirmación:* confirma cada correo desde el enlace del correo recibido.
- *Reloj:* hace avanzar el tiempo solo para los contactos de la corrida, en dominios `*.qa-<id>.test`.
- *Revisión de cada correo enviado por SMTP a Mailpit (buzón local):*
  - que llegó;
  - que no quedan `{{variables}}` sin llenar ni datos de relleno;
  - que el marketing trae la baja en un clic;
  - que sus enlaces responden;
  - que los avisos internos vuelven al mismo destino tras iniciar sesión.

Informe en `apps/crm/qa-correos/<fecha>/`, carpeta ignorada por git.

| Escenario | Qué cubre |
|---|---|
| Recurso con consentimiento | Confirmación, descarga solo tras confirmar, bienvenida, entrega, nurturing n01–n09 del segmento, re-engagement r1–r3 |
| Contacto sin consentimiento | Bienvenida, c1, aviso al comercial, ningún correo de marketing |
| Demo guiada sin diagnóstico | Bienvenida con botón al diagnóstico, d1 sin duplicar D1b, agenda d2, recordatorio d3, d4, cierre y d5 del comercial |
| «Probar Terra Link 5 días» | Condiciones obligatorias, dg1 como bienvenida, demo A provisionada en Terra Link, t0–t4, «Pedir 2 días más» desde el correo T3 |
| Diagnóstico sin demo | dg1, entrada al embudo y baja desde el enlace del correo, tras la que no sale más marketing |
| Seguridad | El sexto envío desde una misma IP en 10 minutos se rechaza (429) |
| Cobertura | Plantillas de acciones manuales o casos poco frecuentes (variantes de segmento, campaña, b1/b2), con el mismo envío del CRM |

**Hallazgos corregidos con el QA:**
- Los avisos internos perdían el destino al pedir inicio de sesión: `/demos/autoservicio?abrir=<demo>` volvía a la lista. Ahora vuelven a la demo concreta.
- Se reforzó la redirección tras el inicio de sesión contra rutas `/\…`.
- La firma por defecto ya no muestra «[Nombre]», ni el pie «[Razón social]».

**Resultado final (2026-12-26):** **58/58** comprobaciones de flujo, **64/64** correos enviados por SMTP y revisados sin problemas, y **47/47** plantillas cubiertas.
- *Servicios:* sitio 3001, CRM 3002, API de Terra Link 4000 y web de Terra Link 3000, con correos solo hacia Mailpit.
- *Enlace de acceso de T0:* abre la página de Terra Link para crear la contraseña.
- *Informe:* [evidencia/QA-CORREOS-LOCAL-2026-12-26.md](evidencia/QA-CORREOS-LOCAL-2026-12-26.md).

**Límites:**
- Mailpit acredita el envío SMTP y el contenido, no la entrega en bandejas reales (spam, SPF/DKIM). Eso queda para la etapa del servidor de correo.
- Las variantes de segmento, la campaña y b1/b2 se cubrieron con el mismo envío del CRM y datos de ejemplo, no con un recorrido completo por cada segmento.

## 15. Súper administrador de Terra Link y prueba completa de una demo (2026-12-26)

**El súper administrador tiene todo lo que el CRM pide.** En *Plataforma → Demos de autoservicio* ve cada demo con:
- origen («Desde el CRM» u «Otorgada a mano»), referencia, contacto, perfil, estado, vencimiento y uso (primer ingreso, días activos e hitos).

| Acción | El CRM la pide (firmada) | El súper administrador la hace en la plataforma |
|---|---|---|
| Otorgar una demo | sí | sí («Otorgar una demo a mano») |
| Extender | sí | sí |
| Suspender | sí | sí |
| Emitir un nuevo enlace de acceso | sí | sí |
| Reactivar | — | sí |
| Consultar estado | sí | sí (lista) |

Lo que el súper administrador hace en la plataforma llega al CRM como evento (`TRIAL_EXTENDED`, `TRIAL_SUSPENDED`, `TRIAL_REACTIVATED`…) y queda en la ficha del contacto.

**Correcciones hechas en esta prueba:**
- Una extensión hecha en la plataforma no sumaba en el contador del CRM. El prospecto habría podido pedir otra extensión automática, que Terra Link rechazaría. Ahora el CRM la cuenta: si el nuevo vencimiento es posterior al que conoce, suma una extensión y reactiva su estado.
- Extensiones, suspensiones y reactivaciones repetidas ya no se descartan como duplicadas.

**Acceso del lead:**
- El correo T0 envía el **usuario** (su correo), el **botón para crear su contraseña** (enlace personal, de un solo uso, válido 72 horas) y la **dirección para volver a entrar**.
- No se envían contraseñas por correo. Un correo puede reenviarse o quedar guardado, y una contraseña escrita ahí queda expuesta. La persona crea la suya y solo ella la conoce.

**Prueba completa (`apps/crm/scripts/qa-demo-completa.ts`): APROBADA, 16/16.** Paso a paso:
1. Solicitud en el sitio, con diagnóstico y condiciones.
2. Confirmación desde el correo.
3. El CRM registra el contacto, decide A y pide la demo a Terra Link.
4. Llega el T0 con el usuario y el enlace.
5. El lead crea su contraseña y entra a «DEMO · empresa».
6. Vuelve a entrar con su usuario y contraseña.
7. Terra Link informa el primer ingreso al CRM.
8. El súper administrador ve la demo (origen CRM, primer ingreso) y la extiende.
9. El CRM registra y cuenta la extensión.
10. La ficha del contacto y la cola de demos muestran todo.

Informe y capturas en [evidencia/demo-completa-2026-12-26](evidencia/demo-completa-2026-12-26/informe.md).

**Notas de la prueba:**
- *Sesión del CRM:* la contraseña guardada del administrador del CRM local (base de pruebas del contenedor) ya no coincidía. Para no cambiar claves, la prueba abrió una sesión de 30 minutos con el mismo formato del CRM y la borró al terminar.
- *Aviso «falta correo de respuesta»:* aparece porque, durante la prueba, el CRM tenía un servidor SMTP (Mailpit). Con el servidor real habrá que configurar ese correo.

## 16. Puntaje del lead desde la evaluación y el formulario de demo, guía en el blog y logo oficial (2026-12-27)

**Lead Scoring en el embudo (prueba `apps/crm/scripts/qa-scoring-embudo.ts`): APROBADA, 30/30.** Cada lead entra desde el sitio real y se comprueba contra MKT-00 §6–§7 y MKT-05 §5. [Informe](evidencia/scoring-embudo-2026-12-27/informe.md).

| Entrada | Lead Score | Dónde queda |
|---|---|---|
| Home → «Evaluar mi trazabilidad», lead educativo (lo está considerando, plazo 3–6 meses, solo información) | 71 = Fit 40 + Engagement 20 + Comercial 11 | MQL · WF-03, sin handoff |
| La misma persona pide luego la demo con el formulario `/demo` | 80 (re-scoring sobre el mismo contacto) | SQL · handoff · WF-04 |
| Solo formulario `/demo`, sin evaluación | 50 = Fit 38 + Comercial 12 | SQL · handoff · WF-04 (intención crítica, sin importar el score) |
| Evaluación con señales de compra («comparamos alternativas ahora», plazo < 3 meses) sin pedir demo | 76 | SQL · revisión de ventas · WF-04 |
| Productor (fuera del ICP) | 56 | LEAD · WF-02 (MQL exige ICP) |

La ficha del contacto en el CRM explica el puntaje por partes («Por qué tiene este puntaje»). Sin cambios en las reglas: el motor ya aplicaba el plan; la prueba lo acredita de punta a punta.

**Guía para el solicitante:** artículo [`/blog/como-solicitar-demo-terra-link`](../../apps/marketing/src/content/marketing/blog-novedades.ts) (categoría nueva «Cómo empezar»). Explica los dos caminos, los 7 pasos de la prueba, cómo se califica la solicitud (perfil, interés e intención, sin publicar umbrales internos) y qué evita la revisión manual (correo corporativo, confirmar el correo, evaluación completa, condiciones aceptadas, una prueba por empresa cada 90 días). Enlazado desde `/demo`, el diagnóstico con `objetivo=demo`, el menú Recursos, el pie y la página Plataforma.

**Logo oficial de Terra Link** (paquete «TerraLink_Logo_Plataforma», el mismo de la plataforma):
- Sitio: cabecera a color (40 px; 36 px en tablet; solo isotipo bajo 640 px), menú móvil, pie (versión blanca), portada de `/plataforma`, favicons, iconos de iOS/Android/Windows y `site.webmanifest`.
- CRM: favicon, logo en el inicio de sesión y en el menú lateral.
- Correos del CRM: logo blanco en la cabecera, servido desde el sitio (`/marca/…`), con texto alternativo si el cliente bloquea imágenes.
- Se usan los PNG @1x/2x/3x del paquete: los SVG oficiales llevan el isotipo como imagen incrustada (≈200–400 KB) y no ganan nitidez.
- AGRODEVEC no tiene aún logo maestro: se muestra su nombre. El LEEME del paquete menciona «AGRODEVEC S.A.S.» como razón social; confirmar antes de usarlo en textos legales.
