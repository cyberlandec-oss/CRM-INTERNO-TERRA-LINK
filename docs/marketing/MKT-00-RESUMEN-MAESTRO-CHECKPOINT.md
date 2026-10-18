# AG TECH EC — Resumen maestro del proyecto de Marketing Automation y Ventas

**Estado:** diseño estratégico y funcional V1.0  
**Fase actual:** inicio de Fase 5 — selección de herramientas  
**Mercado inicial:** ecosistema cacaotero de Ecuador  
**Orientación:** B2B  
**Modelo:** Inbound Marketing + Account-Based Marketing (ABM)  
**Fuente:** checkpoint maestro aportado por el usuario, 2026-10-12

> Este documento es la referencia consolidada para continuar el proyecto sin reconstruir decisiones previas. La arquitectura funcional V1.0 está cerrada; el trabajo continúa con la selección de herramientas. Los objetivos y tasas son metas del proyecto, no resultados garantizados.

## 1. Contexto del producto

AG TECH EC se plantea como una plataforma tecnológica para cadenas agrícolas, inicialmente cacao en Ecuador, con capacidades relacionadas con:

- Trazabilidad.
- Productores y proveedores.
- Parcelas y geolocalización.
- Lotes y movimientos.
- Evidencia documental.
- Análisis de riesgo y deforestación.
- Debida diligencia.
- Preparación de información relacionada con EUDR.
- Integraciones y gestión de datos.

La propuesta no debe reducirse comercialmente a «software EUDR barato». La dirección estratégica es:

> **Trazabilidad + inteligencia y evidencia para cadenas agrícolas latinoamericanas, diseñada desde Latinoamérica.**

El cacao ecuatoriano funciona como mercado inicial y caso de entrada.

## 2. Objetivo SMART

Se definieron dos motores comerciales que deben medirse independientemente.

### Inbound

Durante 90 días: **100 leads B2B → 20 leads calificados → 10 solicitudes de demostración.** El mercado prioritario incluye principalmente exportadores, procesadores y organizaciones vinculadas a cadenas internacionales de cacao.

### ABM

Paralelamente, trabajar **10–15 cuentas estratégicas** del mercado exportador y ecosistema relevante. El objetivo es avanzar por: cuentas objetivo → contactos → engagement → conversaciones → reuniones → oportunidades/pilotos.

> Las 10–15 cuentas ABM no se suman a los 100 leads. Lead y Account son unidades de análisis diferentes.

## 3. Estrategia general

La estrategia seleccionada es **Inbound automatizado + ABM estratégico**.

- Inbound: captar → educar → observar → diagnosticar → convertir.
- ABM: seleccionar → investigar → desarrollar → activar cuentas estratégicas.
- Ambos motores convergen cuando aparece intención comercial.

## 4. ICP

### ICP 1 — Mercado ecuatoriano

Exportadores, procesadores, acopiadores, cooperativas/asociaciones y organizaciones con cadenas de productores.

### ICP 2 — Compradores internacionales/europeos

Organizaciones que necesitan verificar proveedores, trazabilidad, evidencia, origen, due diligence y gestión de riesgo.

### ICP 3 — Enterprise/multinacional

Organizaciones con múltiples proveedores o países, necesidad de integraciones y APIs, y mayor complejidad operativa o de compliance.

## 5. Embudo

**Contenido → Landing → Formulario corto → CRM → Scoring → Nurturing → Diagnóstico → Re-scoring → Demo → Ventas/ABM**

El diagnóstico no es obligatorio en el primer contacto. Se utiliza progressive profiling: primero se captura poca información; posteriormente se obtiene información operacional más profunda cuando el prospecto ya tiene interés.

## 6. Formulario inicial

Mantener el formulario de primera conversión corto, con estos ocho campos:

1. Nombre.
2. Apellido.
3. Empresa.
4. Cargo.
5. Email corporativo.
6. Tipo de empresa.
7. Mercado/destino principal.
8. Estado actual de trazabilidad.

**Tipos de empresa:** Exportador, Procesador, Acopiador, Cooperativa/asociación, Productor, Importador/comprador, Fabricante, Otro.

**Estado de trazabilidad:** Sin sistema, Parcial/manual, Sistema implementado, Buscando mejorar/reemplazar.

Capturar automáticamente: timestamp, URL, landing, campaña, UTM source, UTM medium, UTM campaign, UTM content, first conversion y last conversion.

## 7. Modelo de scoring

No representar toda la realidad comercial mediante un único score.

### Lead Score — 0–100

Mide principalmente calidad, fit, comportamiento e intención del contacto.

- Fit/Profile: máximo 40.
- Engagement/Behavior: máximo 40.
- Commercial/Conversion signals: máximo 20.
- Rangos iniciales: 0–39 frío; 40–69 nurturing; 70–84 potencial MQL; 85–100 alta puntuación.

El score por sí solo no determina MQL o SQL.

- **MQL:** Lead Score ≥70 + ICP válido.
- **SQL:** Lead Score + ICP válido + intención comercial.
- 85 puntos no producen automáticamente un SQL.

### Account Score — 0–100

Mide el valor estratégico de la empresa, no el comportamiento individual. Considera relevancia comercial, escala, exposición EUDR/internacional y potencial estratégico.

- 60–79: posible ABM ligero.
- ≥80: cuenta estratégica/ABM eligible.
- Account Score ≠ ABM Tier.

### Dimensiones independientes

Lead Score, Account Score, Account Engagement, ABM Tier, Engagement Status, Lifecycle y Opportunity Stage son dimensiones distintas.

## 8. Regla transversal de prioridad

> **Intención crítica → ABM → SQL → MQL → Nurturing → Re-engagement**

Una condición superior interrumpe un workflow inferior. Ejemplo: si una persona está en nurturing y solicita una demo, WF-02 se pausa inmediatamente y pasa a WF-04.

Regla técnicamente superior: **Marketing suppression / unsubscribe → STOP marketing.**

## 9. WF-01 — Captación y registro

**Objetivo:** capturar prospectos digitales y estructurarlos correctamente en el CRM.

**Proceso:** formulario → validar → deduplicar → contacto → cuenta → ICP → scoring inicial → segmentación → routing.

Funciones: deduplicación por email; creación/actualización de contacto; asociación Contact–Account; identificación ICP; Lead Score inicial; Account Score inicial; captura de atribución; segmentación; routing.

**Salidas:** WF-02, WF-03, WF-04, WF-05 o No ICP.

> WF-01 captura, identifica, asocia, segmenta, hace scoring inicial y enruta. La calificación completa ocurre progresivamente.

## 10. WF-02 — Nurturing educativo

**Objetivo:** transformar leads aún no preparados comercialmente en prospectos capaces de avanzar a diagnóstico/MQL/SQL.

- Duración: **30 días**.
- Frecuencia máxima: **1 comunicación automatizada cada 3 días**.
- Canal principal: **email**.
- WhatsApp/LinkedIn quedan para fases apropiadas y bajo sus condiciones y consentimientos.
- Adaptar contenido al segmento: exportador (trazabilidad + compliance), procesador (proveedores + lotes + riesgo), acopiador (consolidación + origen), cooperativa (productores + digitalización), comprador europeo (proveedores + due diligence + evidencia), enterprise (datos + integración + API).
- Registrar comportamientos como click, descarga, visita a producto, webinar, diagnóstico iniciado y diagnóstico completado.
- Aplicar caps/ventanas para evitar inflar artificialmente el Lead Score.

**Salidas:** continuar nurturing, WF-03, WF-04, WF-05 o WF-06.

## 11. WF-03 — Diagnóstico

**Objetivo:** pasar de comportamiento observado a información declarada sobre operación, trazabilidad, preparación, necesidad e intención comercial.

**Proceso:** diagnóstico → enriquecer CRM → Lead Score → Account Score → intención → decisión.

> El diagnóstico mide la situación del prospecto; el scoring determina la prioridad comercial. El diagnóstico no certifica cumplimiento EUDR.

## 12. Estructura del diagnóstico

Seis bloques:

- **A. Operación:** volumen, productores/proveedores, instalaciones.
- **B. Cadena de suministro:** etapas gestionadas, trazabilidad de lotes, trazabilidad hacia atrás y hacia adelante.
- **C. Geolocalización:** polígonos, GPS, información parcial, sistemas GIS, análisis geográfico/deforestación.
- **D. Evidencia/EUDR:** documentación disponible, requerimientos de compradores, exposición EUDR, horizonte temporal.
- **E. Tecnología:** Excel, ERP, herramientas desconectadas, plataforma actual, APIs/integraciones, necesidad de reemplazo/mejora.
- **F. Necesidad comercial:** problema principal, solución buscada, plazo de implementación, interés en demo, conversación o piloto.

## 13. Matriz de scoring del diagnóstico

La V1.0 contempla puntuaciones para volumen, número de productores, mercado europeo, trazabilidad, geodatos, deforestación, requerimiento EUDR, plazo de implementación, solución actual, evaluación de alternativas, problema inmediato, conversación, demo y piloto.

Principios metodológicos:

- No asignar puntos arbitrariamente: cada puntuación debe justificar una decisión concreta.
- **Gap ≠ oportunidad automáticamente.** La oportunidad aparece mediante **Gap + Fit + Intención**.
- Limitar scores mediante `MIN(score acumulado, 100)`.

## 14. Eventos de prioridad

Algunas señales no deben esperar al score.

### Intención crítica

Demo, propuesta, piloto, contacto comercial, necesidad inmediata o evaluación activa → **WF-04 / Ventas**.

### Cuenta estratégica

`Account Score ≥80` → **WF-05**.

### MQL

`Lead Score ≥70 + ICP válido` → diagnóstico/BOFU según el contexto.

## 15. WF-04 — Conversión BOFU

**Objetivo:** transformar intención comercial en demo → reunión → oportunidad → piloto/propuesta. Está conectado al objetivo de **10 solicitudes de demo en 90 días**.

**Trigger principal:** `DEMO_REQUESTED`. Produce inmediatamente pausa de nurturing, registro CRM, handoff, asignación, notificación y SLA comercial.

### Demo y oportunidad son diferentes

```text
DEMO_REQUESTED
↓
DEMO_SCHEDULED
↓
DEMO_COMPLETED
↓
OPPORTUNITY_CREATED
↓
OPPORTUNITY_QUALIFIED
```

Solicitud de demo ≠ demo agendada ≠ demo realizada ≠ oportunidad ≠ cliente. Esta separación permite medir correctamente el funnel.

## 16. Sales Handoff

Ventas debe recibir contexto completo, no solo «este contacto pidió demo».

Contexto esperado: cuenta, contacto, cargo, Lead Score, Account Score, mercado, volumen, trazabilidad, geodatos, necesidad, diagnóstico, contenidos consumidos, fuente, intención y acción solicitada.

### SLA V1.0

- Solicitud en horario laboral → primer contacto en **≤4 horas hábiles**.
- Fuera de horario → siguiente período laboral.
- Calibrar la regla posteriormente con datos reales.

## 17. WF-04 KPI

**Principal:** 10 solicitudes de demo.

Secundarios: Lead → Demo; MQL → Demo; SQL → Demo; Demo Requested → Scheduled; Scheduled → Completed; asistencia; no-show; tiempo de respuesta; Demo → Opportunity; Opportunity → Pilot; Opportunity → Proposal.

Con 20 calificados y 10 demos, el SMART plantea **50 % qualified → demo request**. Es una meta académica del proyecto, no una tasa que se deba asumir como resultado real.

## 18. WF-05 — ABM

La unidad principal deja de ser el contacto: **WF-05 trabaja sobre cuentas**.

Objetivo: 10–15 cuentas → contactos → cobertura → engagement → conversaciones → reuniones → oportunidades/pilotos.

**Entrada:** Account Score ≥80, selección manual Tier 1 o señal estratégica.

## 19. ABM Tiers

- **Tier 1:** 10–15 cuentas prioritarias; alta personalización.
- **Tier 2:** cuentas relevantes; personalización media.
- **Tier 3:** mercado general; principalmente inbound.

> Account Score ≠ ABM Tier. El primero es una medición; el segundo, una decisión estratégica.

## 20. Buying Committee

Identificar roles de decisión, no solo leads. Roles potenciales: Dirección/Gerencia, Operaciones, Exportaciones, Trazabilidad, Calidad, Sostenibilidad/ESG, Compliance y Tecnología/IT. No todas las organizaciones tendrán todos esos cargos; son funciones que pueden participar en la decisión.

## 21. Account Coverage

Métrica: **¿cuántos roles relevantes conocemos dentro de la cuenta?**

No se convierte automáticamente en Account Score. Una cuenta no aumenta su valor estratégico simplemente porque se encuentren más contactos.

## 22. Account Engagement

Mide actividad conjunta de una cuenta. No se calcula sumando los Lead Scores de sus contactos. Registra indicadores como Active Contacts, High Intent Contacts, Diagnosis Completed, Product Engagement y Commercial Intent.

Permite medir momentum de cuenta sin contaminar Account Score.

## 23. Regla ABM + BOFU

Una cuenta puede permanecer en ABM aunque uno de sus contactos entre en WF-04. Ejemplo:

```text
ACCOUNT: Tier 1

Contacto A → Nurturing
Contacto B → MQL
Contacto C → SQL → WF-04
Contacto D → Sin engagement
```

Por tanto, WF-04 y WF-05 pueden ejecutarse simultáneamente.

## 24. WF-06 — Re-engagement

**Objetivo:** recuperar contactos que pierden actividad sin interferir con ventas o ABM.

- Inactividad V1.0: **30 días sin engagement significativo**.
- No considerar únicamente aperturas de email.
- Señales significativas: click, descarga, contenido, diagnóstico, producto, respuesta, demo o contacto comercial.

## 25. Exclusiones de WF-06

No entra automáticamente si existe intención crítica, oportunidad activa, proceso comercial, SQL activo o ABM Tier 1 activo con estrategia pendiente.

Jerarquía: **WF-04 / Sales → WF-05 → WF-06**, según corresponda.

## 26. Secuencia WF-06

Duración: **15 días**. Máximo: **3 comunicaciones**.

- Día 0 → valor.
- Día 7 → problema/relevancia.
- Día 15 → confirmación de interés.

Después: engagement → WF-02; diagnóstico → WF-03; intención → WF-04; cuenta estratégica → WF-05; sin respuesta → `INACTIVE`.

## 27. No implementar Score Decay todavía

Decisión V1.0: **no disminuir automáticamente el Lead Score por tiempo**.

Mantener independientes Lead Score, Last Meaningful Engagement y Engagement Status. Ejemplo:

```text
Lead Score: 74
Lifecycle: MQL
Engagement Status: INACTIVE
Last Meaningful Engagement: 45 días
```

Revisar si se necesita score decay después de los primeros 90 días.

## 28. INACTIVE no significa eliminar

Un contacto `INACTIVE` permanece en el CRM, conserva historial, scores, diagnóstico y cuenta; deja de recibir automatizaciones frecuentes y puede reactivarse.

`INACTIVE` no equivale a deleted, disqualified o unsubscribed.

## 29. Consentimiento y suppression

`MARKETING_SUPPRESSED` es un estado independiente. Unsubscribe, oposición o ausencia de condición válida para continuar comunicaciones debe detener el marketing correspondiente.

No clasificarlo simplemente como inactividad. **Suppression tiene prioridad sobre cualquier workflow de marketing.**

## 30. Los seis workflows definitivos

| Workflow | Función | Unidad |
|---|---|---|
| WF-01 | Captación y registro | Contacto + Cuenta |
| WF-02 | Nurturing | Contacto |
| WF-03 | Diagnóstico | Contacto + Cuenta |
| WF-04 | Conversión BOFU | Contacto + Oportunidad |
| WF-05 | ABM | Cuenta |
| WF-06 | Re-engagement | Contacto |

Arquitectura conceptual:

```text
                    MERCADO
                       │
             ┌─────────┴─────────┐
             │                   │
          INBOUND               ABM
             │                   │
           WF-01               WF-05
             │                   │
           WF-02                 │
             │                   │
           WF-03                 │
             │                   │
             └─────────┬─────────┘
                       │
                     WF-04
                       │
                     SALES

WF-06 ← pérdida de engagement
  │
  └──→ WF-02 / WF-03 / WF-04 / WF-05
```

## 31. Matriz Maestra de Automatización

Tras cerrar WF-01–06, se construyó la estructura técnica:

**Trigger → Condición → Datos CRM → Acción → Workflow → Responsable → SLA → KPI → Excepción**

Triggers principales: formulario enviado; contacto creado o existente; cuenta identificada; ICP identificado; Lead Score; Account Score; click; descarga; visita de producto; MQL; diagnóstico iniciado/completado; intención detectada; demo solicitada/agendada/realizada; handoff; no-show; oportunidad; Account Score ≥80; Tier 1; engagement ABM; 30 días sin actividad; re-engagement; inactive; unsubscribe; suppression.

## 32. Jerarquía técnica del motor

Antes de cualquier acción:

1. `MARKETING_SUPPRESSED` → STOP marketing.
2. Intención crítica / Sales active → WF-04.
3. ABM prioritario → WF-05.
4. SQL → WF-04.
5. MQL → WF-03 / BOFU.
6. Nurturing eligible → WF-02.
7. Inactivo elegible → WF-06.

Esto impide que workflows diferentes compitan por el mismo contacto.

## 33. Modelo mínimo de datos CRM

### Contact

`contact_id`, email, role, ICP_status, lifecycle_stage, intent_status, lead_score, engagement_status, last_meaningful_engagement.

### Account

`account_id`, account_type, account_score, account_engagement, abm_eligible, abm_tier, account_owner.

### Attribution

original_source, latest_source, first_conversion, last_conversion y campos UTM.

### Workflow

active_workflow, workflow_status, workflow_entry_date, workflow_exit_reason.

### Diagnosis

diagnosis_status, diagnosis_date, campos operacionales, de trazabilidad, geodatos/GIS y necesidad/intención.

### Sales

demo_status, demo_requested_at, demo_scheduled_at, demo_completed_at, sales_owner, sales_status, opportunity_id.

### Consent

marketing_status, consent_status, consent_source, consent_timestamp.

## 34. Taxonomía de eventos

Normalizar los eventos independientemente del software elegido:

```text
FORM_SUBMITTED
CONTACT_CREATED
ACCOUNT_ASSOCIATED
EMAIL_CLICKED
CONTENT_DOWNLOADED
PRODUCT_VIEWED
DIAGNOSIS_STARTED
DIAGNOSIS_COMPLETED
MQL_REACHED
COMMERCIAL_INTENT_DETECTED
DEMO_REQUESTED
DEMO_SCHEDULED
DEMO_COMPLETED
DEMO_NO_SHOW
OPPORTUNITY_CREATED
ABM_ACCOUNT_ACTIVATED
ABM_CONTACT_ENGAGED
ABM_MEETING_CREATED
REENGAGEMENT_STARTED
CONTACT_REACTIVATED
CONTACT_INACTIVE
MARKETING_UNSUBSCRIBED
MARKETING_SUPPRESSED
```

La arquitectura funcional no depende de la plataforma tecnológica.

## 35. Dashboards separados

No mezclar las unidades de análisis.

### Dashboard Inbound

```text
100 Leads
↓
20 Qualified
↓
10 Demo Requested
↓
Demo Scheduled
↓
Demo Completed
↓
Opportunity
↓
Pilot
↓
Customer
```

### Dashboard ABM

```text
10–15 Target Accounts
↓
Researched
↓
Contacts identified
↓
Account Coverage
↓
Engaged Accounts
↓
Conversations
↓
Meetings
↓
Opportunities
↓
Pilots
```

## 36. Estado actual: Fase 5

La arquitectura funcional V1.0 está conceptualmente cerrada. Comienza la **Fase 5 — Selección de herramientas**.

No seleccionar herramientas por intuición o popularidad. Primero existen requisitos; las herramientas deben demostrar que pueden satisfacerlos.

## 37. Los 14 bloques para evaluar herramientas

1. CRM y modelo Contact–Account.
2. Lead Score + Account Score.
3. Workflows y lógica condicional.
4. Formularios + landing pages.
5. Email nurturing y re-engagement.
6. Diagnóstico y campos personalizados.
7. Sales handoff, pipeline y SLA.
8. ABM.
9. Consentimiento y suppression.
10. UTM, eventos y atribución.
11. Integraciones, API/webhooks.
12. Dashboards y KPI.
13. Coste y escalabilidad.
14. Complejidad de implementación.

## 38. Requisitos por importancia

La matriz debe distinguir:

- **Críticos:** una carencia puede descartar una arquitectura. Ejemplos: Contact–Account, workflows, scoring, consentimiento/suppression y modelo de datos adecuado.
- **Altos:** importantes, pero potencialmente solucionables mediante integración.
- **Deseables:** aportan eficiencia, pero no necesariamente bloquean V1.0.

> Un gap crítico no puede esconderse detrás de una puntuación promedio alta.

## 39. Arquitecturas a comparar

No se presupone que una suite sea mejor.

- **A. Suite única:** CRM + marketing + sales + forms + analytics.
- **B. Stack integrado:** CRM central + herramientas especializadas.
- **C. Arquitectura híbrida:** plataforma principal + componentes especializados donde exista justificación funcional/económica.

## 40. Filosofía tecnológica

> **Presupuesto controlado + arquitectura preparada para escalar.**

Evitar infraestructura enterprise innecesariamente costosa para validar los primeros 90 días y herramientas baratas que obliguen a reconstruir CRM, Contact–Account, scoring, automatizaciones, datos o integraciones.

Evaluar tres horizontes: **Lean/MVP → Growth → Enterprise-ready**.

## 41. Herramientas/categorías a investigar

Investigar CRM, marketing automation, formularios, landing pages, email, agenda, WhatsApp cuando corresponda, integración, analytics, ABM, consentimiento y dashboards.

Alternativas mencionadas para investigar, sin selección previa: HubSpot, ActiveCampaign, Salesforce, Zoho, Make, Zapier, ManyChat y otras que puedan encajar mejor.

> Ninguna herramienta está seleccionada todavía.

## 42. Matriz de selección pendiente

El siguiente entregable debe comparar, aproximadamente:

| Capacidad | Prioridad |
|---|---|
| Contact–Account | Crítica |
| Lead Score | Crítica |
| Account Score | Crítica |
| Workflows | Crítica |
| Consent/Suppression | Crítica |
| ABM | Alta |
| Pipeline | Alta |
| Agenda | Alta |
| API/Webhooks | Alta |
| Attribution | Alta |
| Dashboards | Alta |
| Coste | Alta |
| Escalabilidad | Alta |
| Complejidad | Alta |

La evaluación no será solo numérica: incluirá gaps críticos, dependencias, necesidad de integraciones y coste total de arquitectura.

## 43. Estado global del trabajo

```text
ESTRATEGIA
├── Objetivo SMART                         ✅
├── ICP                                    ✅
├── Funnel TOFU/MOFU/BOFU                  ✅
├── Customer Journey                       ✅
├── Formulario inicial                     ✅
├── Lead Score V1.0                        ✅
├── Account Score V1.0                     ✅
├── Account Engagement                     ✅
├── ABM Tier                               ✅
├── Engagement Status                      ✅
├── Lifecycle                              ✅
├── WF-01 Captación                        ✅
├── WF-02 Nurturing                        ✅
├── WF-03 Diagnóstico                      ✅
├── WF-04 Conversión BOFU                  ✅
├── WF-05 ABM                              ✅
├── WF-06 Re-engagement                    ✅
├── Matriz Maestra de Automatización V1.0  ✅
├── Modelo mínimo CRM                      ✅
├── Taxonomía inicial de eventos            ✅
├── Reglas de prioridad                    ✅
└── FASE 5 — HERRAMIENTAS                  ⏭️
    ├── Investigación actualizada          ⏭️
    ├── Matriz comparativa                 ⏭️
    ├── Suite vs Stack vs Híbrida          ⏭️
    ├── Coste                              ⏭️
    ├── Escalabilidad                      ⏭️
    └── Arquitectura recomendada           ⏭️

DESPUÉS
├── KPI/dashboard final                    ⏭️
├── Implementación técnica                 ⏭️
├── Validación end-to-end                  ⏭️
└── Documento/presentación final           ⏭️
```

## 44. Punto exacto para continuar

Continuar directamente con:

> «Continuemos con Fase 5. Investiga y compara las herramientas actuales contra los 14 requisitos de AG TECH EC, considerando los escenarios Lean/MVP, Growth y Enterprise-ready. No selecciones por popularidad: identifica capacidades reales, restricciones, precios, gaps críticos, integraciones necesarias y coste/complexity total. Compara Suite única vs Stack integrado vs Arquitectura híbrida y termina proponiendo la arquitectura tecnológica para V1.0 y su ruta de escalabilidad.»

## 45. Checkpoint consolidado

La Arquitectura de Marketing Automation y Ventas V1.0 se considera cerrada en estrategia y workflows. El punto de continuación es la investigación comparativa de Fase 5; no es necesario volver a diseñar los workflows para comenzar esa evaluación.

## 46. Principio de continuidad

Usar este checkpoint como contexto base, mantener separadas las métricas de Inbound y ABM, distinguir lead de account, conservar las reglas de prioridad y suppression, y validar las capacidades reales de herramientas contra requisitos críticos antes de recomendar una arquitectura.
