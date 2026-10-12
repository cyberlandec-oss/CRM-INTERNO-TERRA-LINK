% Especificación de dashboards
%% Paquete 7 de MKT-01 · Inbound, nurturing, diagnóstico, conversión, ABM y calidad de datos · independiente de la herramienta (se implementa en Fase 5) · v1.0 · 2026-10-04

## Principios

- **No mezclar unidades.** Inbound cuenta contactos (leads); ABM cuenta cuentas. Nunca se suman en un mismo número.
- **Cada métrica tiene una definición única**, un evento de origen y una fórmula. Si dos personas calculan distinto, gana esta tabla.
- **Estados separados:** demo solicitada ≠ agendada ≠ realizada ≠ oportunidad. Lead Score, Account Score, Engagement Status y Lifecycle son campos distintos.
- **Fechas:** cada métrica se mide por la fecha del evento que la define (por ejemplo, una demo realizada cuenta el día que se realizó, no el día que se pidió).
- **Exclusiones permanentes:** contactos de prueba (dominio del equipo, correos `+test`), registros duplicados y spam bloqueado por el formulario.
- **Privacidad:** los dashboards muestran datos agregados. El detalle por persona solo lo ven Comercial y Marketing.

# 1. Dashboard Inbound (objetivo de 90 días)

## 1.1 Embudo principal

| # | Etapa | Definición | Evento / campo | Meta 90 días |
|---|---|---|---|---|
| 1 | Leads B2B | Contactos nuevos creados desde un formulario del sitio con email válido, sin duplicar y que no son spam | `CONTACT_CREATED` con origen formulario | 100 |
| 2 | Leads calificados (MQL) | Lead Score ≥ 70 y tipo de empresa dentro del ICP | `MQL_REACHED` (primera vez) | 20 |
| 3 | Demo solicitada | Solicitud desde /demo, diagnóstico con intención de demo o piloto, o WhatsApp registrado como demo | `DEMO_REQUESTED` | 10 |
| 4 | Demo agendada | Fecha y hora aceptadas | `DEMO_SCHEDULED` | — |
| 5 | Demo realizada | La sesión se hizo | `DEMO_COMPLETED` | — |
| 6 | Oportunidad | Necesidad + encaje + siguiente paso con fecha | `OPPORTUNITY_CREATED` | — |
| 7 | Piloto | Piloto acordado por escrito | Etapa de oportunidad = Piloto | — |
| 8 | Cliente | Contrato firmado | Etapa = Ganada | — |

Visualización: embudo horizontal con el número de cada etapa, la meta al lado de las etapas 1–3 y la tasa de paso entre etapas. Filtros: periodo, segmento, fuente (utm_source), campaña.

## 1.2 Tasas de conversión

| Tasa | Fórmula | Referencia del plan |
|---|---|---|
| Lead → MQL | MQL del periodo / leads del periodo | 20 % |
| MQL → Demo solicitada | Demos solicitadas / MQL | 50 % |
| Demo solicitada → agendada | Agendadas / solicitadas | Seguimiento |
| Agendada → realizada (asistencia) | Realizadas / agendadas | Seguimiento |
| Realizada → oportunidad | Oportunidades / realizadas | Seguimiento |

Nota: las tasas de cohorte (de los leads de octubre, cuántos llegaron a demo) se calculan aparte de las tasas del periodo. Mostrar ambas cuando haya 60 días de datos.

## 1.3 Ritmo hacia la meta

| Métrica | Fórmula |
|---|---|
| Leads acumulados vs. meta lineal | Leads acumulados / (100 × días transcurridos / 90) |
| Leads por semana | Conteo semanal de la etapa 1 |
| Proyección a 90 días | Promedio de las últimas 4 semanas × semanas restantes + acumulado |

## 1.4 Atribución

| Vista | Dimensión | Métricas |
|---|---|---|
| Por fuente | utm_source / utm_medium (primer toque y último toque por separado) | Leads, MQL, demos solicitadas |
| Por campaña | utm_campaign (convención de MKT-02) | Leads, MQL, demos, costo por lead si hay inversión |
| Por pieza | utm_content | Leads y demos |
| Por CTA del sitio | cta_id (ref) de la conversión | Conversiones por botón y sección (hero, EUDR, final, soluciones) |
| Por recurso | resource_id | Descargas, leads nuevos, MQL posteriores |

Regla: el primer toque explica de dónde vienen los leads; el último toque explica qué los hizo convertir. No se mezclan en la misma columna.

# 2. Dashboard de sitio y contenido

| Métrica | Definición | Evento |
|---|---|---|
| Visitas a la Home | Sesiones con `HOME_VIEWED` | Analítica web (con consentimiento) |
| Clics en CTA por sección | Conteo de `CTA_CLICKED`, `DEMO_CTA_CLICKED`, `DIAGNOSIS_CTA_CLICKED` por `section` y `cta_id` | Analítica web |
| Tasa de conversión del formulario | Envíos válidos / vistas de página con formulario (/demo, /recursos/*, /diagnostico, /contacto) | `FORM_SUBMITTED` / vistas |
| Visitas a soluciones | `SOLUTION_PAGE_VIEWED` por `segment_id` | Analítica web |
| Preguntas frecuentes abiertas | `FAQ_OPENED` por `cta_id` | Analítica web |
| Clics a WhatsApp | `WHATSAPP_CLICKED` por `section` | Analítica web |
| Aceptación de cookies analíticas | Aceptan / muestran banner | Banner de consentimiento |

Advertencia: la analítica web solo registra a quien acepta cookies analíticas. Los números del sitio son una muestra; los del CRM (formularios) son completos. No dividir uno entre otro sin advertirlo.

# 3. Dashboard de nurturing (WF-02 y WF-06)

| Métrica | Definición | Meta orientativa |
|---|---|---|
| Contactos en WF-02 | Activos en la secuencia | — |
| Tasa de clic por correo | Contactos con clic / entregados, por correo (n00–n09) | ≥ 3 % |
| Tasa de clic por segmento | Igual, filtrado por módulo de segmento | Comparar segmentos |
| Bajas por correo | `MARKETING_UNSUBSCRIBED` / entregados | < 0,5 % por envío |
| Rebotes | Rebotes duros / enviados | < 2 % |
| Salidas de WF-02 por motivo | Demo, diagnóstico, SQL, baja, fin de secuencia | — |
| Re-engagement | Contactos que vuelven a tener actividad tras WF-06 / entraron en WF-06 | — |
| Contactos INACTIVE | Total al cierre del periodo | — |

La apertura no se usa como métrica de decisión (poco fiable por la privacidad de los clientes de correo).

# 4. Dashboard de diagnóstico (WF-03)

| Métrica | Definición | Evento |
|---|---|---|
| Diagnósticos iniciados | Personas que pulsan “Empezar el diagnóstico” | `DIAGNOSIS_STARTED` |
| Abandono por bloque | Último `DIAGNOSIS_STEP_COMPLETED` alcanzado | Analítica web |
| Diagnósticos completados | Envíos válidos al servidor | `DIAGNOSIS_COMPLETED` |
| Tasa de finalización | Completados / iniciados | — |
| Distribución de madurez por bloque | Porcentaje de diagnósticos en nivel inicial, en desarrollo, avanzado, por bloque | CRM (campos de diagnóstico) |
| Próximo paso elegido | Piloto, demo, conversación, información | CRM |
| Diagnóstico → demo | Contactos con demo solicitada en los 14 días posteriores / completados | CRM |

Uso comercial: la distribución de madurez indica qué contenido hace falta (si “Geolocalización” es el bloque más débil para la mayoría, priorizar contenido sobre ese tema).

# 5. Dashboard de conversión y SLA (WF-04)

| Métrica | Definición | Meta |
|---|---|---|
| Tiempo al primer contacto | Mediana de horas hábiles entre `DEMO_REQUESTED` y el primer contacto humano registrado | ≤ 4 h hábiles |
| Cumplimiento del SLA | Solicitudes contactadas en ≤ 4 h hábiles / solicitudes | ≥ 90 % |
| Demos por estado | Solicitadas, agendadas, realizadas, no asistió, cerradas sin respuesta | — |
| Tasa de no asistencia | `DEMO_NO_SHOW` / agendadas | < 20 % |
| Tiempo solicitud → demo | Mediana de días | ≤ 5 días hábiles |
| Oportunidades abiertas por etapa | Conteo por etapa | — |
| Motivos de pérdida | Conteo por motivo (precio, momento, función faltante, sin respuesta, fuera de ICP) | — |
| Funciones faltantes pedidas | Conteo por función (captura sin conexión, mapa, SSO, importación Excel…) | Entrada para Producto |

# 6. Dashboard ABM (WF-05)

Fuente inicial: la hoja «MKT-07 Account Score ABM.xlsx» (pestañas Resumen y Cobertura) hasta que la herramienta elegida en Fase 5 lo soporte.

| # | Etapa | Definición | Meta 90 días (propuesta) |
|---|---|---|---|
| 1 | Cuentas Tier 1 | Cuentas con Tier 1 asignado | 10–15 |
| 2 | Investigadas | Dossier completo | 100 % |
| 3 | Con contactos | ≥ 3 contactos identificados | 100 % |
| 4 | Coverage | ≥ 60 % de roles clave cubiertos | ≥ 60 % |
| 5 | Engaged | Account Engagement Medio o Alto | ≥ 50 % |
| 6 | Conversación | Al menos una conversación registrada | ≥ 6 cuentas |
| 7 | Reunión | Reunión o demo realizada | ≥ 4 cuentas |
| 8 | Oportunidad | Oportunidad creada | ≥ 2 cuentas |
| 9 | Piloto | Piloto acordado | ≥ 1 cuenta |

Vistas adicionales: tabla de cuentas Tier 1 con Account Score, coverage, engagement, estado y próxima acción; cuentas sin actividad en 21 días (alerta).

# 7. Consentimiento y calidad de datos

| Métrica | Definición | Umbral de alerta |
|---|---|---|
| Contactos con consentimiento de marketing | Con opt-in / total | — |
| Suprimidos | `MARKETING_SUPPRESSED` acumulados | — |
| Solicitudes de derechos (LOPDP) | Abiertas, respondidas, días de respuesta | Respuesta > 15 días |
| Leads sin UTM | Leads con utm_source vacío / leads | > 30 % |
| Duplicados detectados | Contactos fusionados por email | — |
| Leads sin tipo de empresa o mercado | Campos obligatorios vacíos (no debería ocurrir) | > 0 |
| Formularios con error | Errores de `/api/leads` y `/api/diagnosis` | > 2 % de los envíos |

# 8. Rutina de revisión

| Frecuencia | Reunión | Dashboards | Decisiones |
|---|---|---|---|
| Diaria (5 min) | Comercial | SLA y demos nuevas | Asignar y contactar |
| Semanal (30 min) | Marketing + Comercial | Inbound, nurturing, conversión, ABM Tier 1 | Ajustar campañas, priorizar cuentas |
| Mensual (60 min) | Dirección | Todos + calidad de datos | Metas, presupuesto, cambios de Tier, contenido nuevo |
| Día 90 | Dirección | Cierre del objetivo | Revisar umbrales de scoring y metas del siguiente trimestre |

# 9. Requisitos para la herramienta (entrada a Fase 5)

- Contactos y cuentas como objetos separados y asociados.
- Campos personalizados para Lead Score (3 componentes), Account Score, Tier, estados de demo y diagnóstico.
- Registro de eventos con fecha (los de MKT-00 §10) vía formulario, API o webhook.
- Primer y último toque de atribución en campos distintos.
- Reportes de embudo por etapas con filtros por segmento y campaña.
- Exportación de datos (CSV o API) para construir los dashboards fuera de la herramienta si hiciera falta.
