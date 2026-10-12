% Fase 5 — Selección de herramientas
%% Paquete 8 de MKT-01 · CRM, email y automatización para ejecutar WF-01 a WF-06 · se usa junto con «MKT-09 Matriz de herramientas Fase 5.xlsx» · precios consultados el 2026-10-04

## Resumen

**Recomendación para los primeros 90 días (Lean / MVP):** **Zoho CRM Professional + Zoho Marketing Automation Professional**, con una prueba de concepto de 2 semanas antes de contratar. Es la única opción que cubre todos los bloques críticos sin gaps a un coste bajo: unos **106 USD al mes** para 2 usuarios y ~2 500 contactos (≈ 1 270 USD el primer año).

**Alternativa si se prioriza la facilidad de uso sobre el coste:** **HubSpot Marketing Hub Professional** (la mejor puntuación técnica, 93/100), pero cuesta unos **800 USD al mes más 3 000 USD de onboarding obligatorio** (≈ 12 600 USD el primer año). Encaja mejor en la etapa Growth.

**Descartadas para el MVP por gap crítico:** HubSpot Starter (automatización y scoring limitados) y Salesforce Starter (sin API para recibir los leads del sitio).

| Opción | Arquitectura | Puntuación | Gaps críticos | Mensual aprox. | Primer año aprox. | Resultado |
|---|---|---|---|---|---|---|
| A · HubSpot Starter | Suite ligera | 69 | 2 | 40 USD | 480 USD | Descartada |
| B · HubSpot Marketing Pro | Suite completa | 93 | 0 | 800 USD | 12 600 USD | Muy adecuada (cara) |
| C · Zoho CRM + Marketing Automation | Suite económica | 84 | 0 | 106 USD | 1 272 USD | **Recomendada MVP** |
| D · Pipedrive + ActiveCampaign + Make | Stack integrado | 67 | 0 | 222 USD | 2 664 USD | Adecuada |
| E · Brevo + scoring propio + Make | Híbrida | 67 | 0 | 98 USD | 2 676 USD | Adecuada |
| F · Salesforce Starter | Referencia Enterprise | 62 | 1 | 50 USD | 600 USD | Descartada |

Supuestos de coste: 2 usuarios, ~2 500 contactos, ~20 000 correos al mes, facturación anual, USD sin impuestos. Los precios cambian y dependen del número de contactos: confirmar en la página oficial antes de contratar.

# 1. Qué tiene que hacer la herramienta

El sitio ya resuelve formularios, landings, diagnóstico (con cálculo en el servidor), UTM y consentimiento. La herramienta tiene que **recibir** esos datos y **ejecutar** el resto del plan:

| Bloque | Criticidad | Por qué |
|---|---|---|
| CRM Contacto–Cuenta | Crítico | Lead y Account son unidades distintas (MKT-00 §2) |
| Lead Score + Account Score | Crítico | MQL, ABM eligible y routing dependen de ellos |
| Workflows WF-01 a WF-06 | Crítico | Ramas, esperas, salidas y prioridad entre flujos |
| Email marketing | Crítico | Los 10 correos de WF-02, los de WF-04 y los de WF-06 |
| Consentimiento y supresión | Crítico | MARKETING_SUPPRESSED manda sobre todo (LOPDP) |
| API y webhooks | Crítico | El sitio envía leads y diagnósticos por API |
| Diagnóstico y campos personalizados | Alto | 6 bloques, nivel y próximo paso |
| Handoff, pipeline y SLA | Alto | Respuesta en 4 horas hábiles, estados de demo separados |
| ABM | Alto | Tiers, buying committee, cobertura |
| UTM, eventos y atribución | Alto | Primer y último toque separados |
| Dashboards | Alto | Embudos inbound y ABM sin mezclar unidades |
| Coste y escalabilidad | Alto | Presupuesto de una empresa en arranque |
| Complejidad | Alto | Equipo pequeño |
| Formularios y landings | Deseable | Ya están en el sitio propio |

Regla del plan: **un gap crítico no se esconde tras un promedio.** Una opción con un bloque crítico en 2 o menos queda descartada para ese horizonte.

# 2. Evaluación por opción

## A · HubSpot Starter (Customer Platform)

- **A favor:** muy fácil de usar, barato (20 USD por asiento de lista, con ofertas desde 7), contactos y empresas asociados, API.
- **En contra:** la automatización del plan Starter es básica y limitada; los flujos con ramas, las propiedades calculadas y el scoring avanzado están en Professional. No permite montar WF-02 a WF-06 ni el Account Score como pide el plan.
- **Veredicto:** descartada para el MVP (2 gaps críticos: scoring y workflows). Útil solo si se acepta operar el nurturing a mano.

## B · HubSpot Marketing Hub Professional

- **A favor:** cubre todos los bloques; flujos potentes, scoring, herramientas ABM, informes de atribución y facilidad de uso. Es la opción más rápida de poner en marcha.
- **En contra:** 800 USD al mes con 3 asientos y 2 000 contactos de marketing, más 3 000 USD de onboarding obligatorio; los contactos adicionales encarecen el plan.
- **Veredicto:** muy adecuada técnicamente; recomendable en Growth o si hay presupuesto desde el inicio.

## C · Zoho CRM Professional + Zoho Marketing Automation Professional

- **A favor:** Cuentas y Contactos nativos; reglas de scoring y flujos en el CRM (scoring desde el plan Standard); blueprint para el proceso comercial y las tareas de SLA; módulos y campos personalizados; API y webhooks; recorridos de email en Marketing Automation. Sin cuota de onboarding.
- **En contra:** son dos aplicaciones que hay que conectar y configurar; la interfaz es menos intuitiva que la de HubSpot; las funciones de IA (Zia) y los módulos personalizados avanzados están en Enterprise (40 USD por usuario).
- **Coste:** 23 USD por usuario (CRM Professional) + Marketing Automation desde 29 USD al mes según contactos (≈ 60 para ~2 500, a confirmar).
- **Veredicto:** recomendada para el MVP.

## D · Pipedrive Premium + ActiveCampaign Plus + Make

- **A favor:** Pipedrive es excelente para el pipeline y el seguimiento comercial (scoring personalizado en Premium); ActiveCampaign es muy fuerte en automatización de email y scoring de contactos.
- **En contra:** datos repartidos en dos sistemas que hay que sincronizar con Make: riesgo en la supresión (una baja tiene que llegar a ambos), en la atribución y en los dashboards. ABM débil.
- **Veredicto:** adecuada, pero más cara y frágil que C.

## E · Híbrida: Brevo Standard + CRM de Brevo + scoring en la API propia + Make

- **A favor:** el envío de correos más barato; el sitio ya calcula el diagnóstico en el servidor, así que el Lead Score también se puede calcular allí y enviarse como campo.
- **En contra:** el contact scoring de Brevo solo está en Professional (desde 499 USD); hay que desarrollar y mantener la lógica de scoring; CRM básico y sin ABM; dashboards repartidos.
- **Veredicto:** adecuada si hay capacidad de desarrollo y se quiere el mínimo coste mensual.

## F · Salesforce Starter Suite

- **A favor:** marca de referencia para clientes Enterprise; incluye campañas de nurturing y scoring.
- **En contra:** el plan Starter no incluye acceso a la API, imprescindible para recibir los leads del sitio; el plan Pro (100 USD por usuario, contrato anual) la ofrece como complemento.
- **Veredicto:** descartada para el MVP; se reconsidera en el horizonte Enterprise.

# 3. Recomendación por horizonte

| Horizonte | Disparador para avanzar | Opción | Riesgo a vigilar |
|---|---|---|---|
| Lean / MVP (90 días) | — | C · Zoho CRM + Marketing Automation | Configuración en dos aplicaciones: reservar 2–3 semanas |
| Growth | Más de 3 000 contactos, 3 o más comerciales, ABM Tier 1 activo | Zoho CRM Enterprise o HubSpot Marketing Pro | Coste y contactos adicionales en HubSpot |
| Enterprise-ready | Clientes multinacionales que exigen integraciones o SSO | HubSpot Enterprise o Salesforce Pro/Enterprise | Migración: usar desde hoy los nombres de campos y eventos de MKT-02 |

**Para no quedar atrapados:** el sitio envía los datos por una sola función (`/api/leads`, `/api/diagnosis`, `/api/preferences`). Cambiar de herramienta en el futuro significa cambiar ese conector, no el sitio. Mantener la taxonomía de eventos y campos de MKT-02 en cualquier herramienta.

# 4. Prueba de concepto (2 semanas)

Antes de contratar, abrir las pruebas gratuitas de **C** (recomendada) y **B** (alternativa) y ejecutar las 12 pruebas de la pestaña «Prueba» del Excel. Las más importantes:

1. Enviar un lead desde `/api/leads` y comprobar que llegan los 8 campos, los UTM y el `cta_id`.
2. Deduplicar por email y asociar el contacto a su cuenta.
3. Calcular el Lead Score con 3 componentes y tope de 100, y el Account Score de 4 dimensiones.
4. WF-02 con salida automática cuando el contacto pide una demo (en menos de 5 minutos).
5. Una baja desde el pie del correo detiene todos los flujos de marketing.
6. Nunca 2 correos automatizados en menos de 72 horas.
7. Tarea de handoff con vencimiento de 4 horas hábiles.
8. Dashboard de embudo leads → MQL → demo solicitada.

Si una prueba crítica falla, se cambia la puntuación en la pestaña «Matriz» y el resultado se recalcula.

# 5. Privacidad (LOPDP)

- Firmar el acuerdo de tratamiento de datos (DPA) del proveedor elegido y registrar dónde se alojan los datos; HubSpot y Zoho ofrecen centros de datos en EE. UU. y la UE.
- La política de privacidad del sitio debe nombrar la herramienta como encargado del tratamiento y mencionar la transferencia internacional.
- Revisión de Legal antes de importar contactos.

# 6. Plan de implementación (MVP con la opción C)

| Semana | Trabajo |
|---|---|
| 1 | Prueba de concepto (pruebas 1–6) y decisión |
| 2 | Pruebas 7–12; contratación; DPA; campos y módulos (Contacto, Cuenta, Diagnóstico, Demo) según MKT-02 |
| 3 | Conector del sitio (`/api/leads`, `/api/diagnosis`, `/api/preferences`) hacia la API de la herramienta; deduplicación |
| 4 | Lead Score y Account Score; supresión; WF-01 |
| 5 | Carga de los correos de MKT-04 (WF-02, WF-06) y de MKT-06 (WF-04); handoff y SLA |
| 6 | Dashboards de MKT-08; pruebas de extremo a extremo; activación |

# Fuentes

- HubSpot Marketing Hub: hubspot.com/pricing/marketing; spotsaas.com/blog/hubspot-pricing (sep. 2026); hackceleration.com/labs/compare/hubspot-vs-zoho (jun. 2026)
- ActiveCampaign: emailtooltester.com/en/reviews/activecampaign/pricing (ago. 2026)
- Zoho CRM: layer3labs.io/guides/zoho-crm-pricing (sep. 2026) · Zoho Marketing Automation: g2.com/products/zoho-marketinghub/pricing
- Brevo: brevo.com/pricing; emailtooltester.com/en/reviews/brevo/pricing (ago. 2026)
- Pipedrive: pipedrive.com/en/pricing
- Salesforce: salesforce.com/small-business/pricing
- Make: use-apify.com/blog/make-com-pricing-2026 (mar. 2026) · Zapier: zapier.com/pricing
