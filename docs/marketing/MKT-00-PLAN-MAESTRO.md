# MKT-00 — Plan maestro de Marketing Automation y Ventas (checkpoint V1.0)

**Estado:** arquitectura funcional V1.0 cerrada · **Fase actual:** inicio de Fase 5 (selección de herramientas)
**Mercado inicial:** cacao en Ecuador · **Modelo:** B2B, Inbound + ABM
**Fuente:** resumen maestro aportado por el usuario (2026-10-04). Versión condensada; conserva todas las reglas y cifras.

> Para el checkpoint completo de 46 secciones, usa [MKT-00-RESUMEN-MAESTRO-CHECKPOINT.md](MKT-00-RESUMEN-MAESTRO-CHECKPOINT.md). Este archivo conserva la versión condensada.

## 1. Producto y posicionamiento
Plataforma para cadenas agrícolas (inicio: cacao EC): trazabilidad, productores/proveedores, parcelas y geolocalización, lotes, evidencia, riesgo, deforestación, debida diligencia, preparación EUDR, integraciones. No posicionar como “software EUDR barato”. Dirección: **trazabilidad + inteligencia y evidencia para cadenas agrícolas latinoamericanas, diseñada desde Latinoamérica.**

## 2. Objetivos SMART (medición independiente)
- **Inbound, 90 días:** 100 leads B2B → 20 calificados → 10 solicitudes de demo.
- **ABM:** 10–15 cuentas estratégicas → contactos → engagement → conversaciones → reuniones → oportunidades/pilotos.
- **Las cuentas ABM no se suman a los 100 leads.** Lead y Account son unidades distintas.

## 3. ICP
1. **Ecuador:** exportadores, procesadores, acopiadores, cooperativas/asociaciones, organizaciones con productores.
2. **Compradores internacionales/europeos:** verificación de proveedores, trazabilidad, evidencia, origen, due diligence, riesgo.
3. **Enterprise/multinacional:** múltiples proveedores y países, integraciones, API, complejidad de compliance.

## 4. Embudo
Contenido → Landing → Formulario corto → CRM → Scoring → Nurturing → Diagnóstico → Re-scoring → Demo → Ventas/ABM. Diagnóstico no obligatorio en el primer contacto (progressive profiling).

## 5. Formulario inicial (8 campos)
Nombre · Apellido · Empresa · Cargo · Email corporativo · Tipo de empresa · Mercado/destino principal · Estado actual de trazabilidad.
- **Tipo de empresa:** Exportador, Procesador, Acopiador, Cooperativa/asociación, Productor, Importador/comprador, Fabricante, Otro.
- **Estado de trazabilidad:** Sin sistema, Parcial/manual, Sistema implementado, Buscando mejorar/reemplazar.
- **Automáticos:** timestamp, URL, landing, campaña, UTM source/medium/campaign/content, first conversion, last conversion.

## 6. Scoring y dimensiones
- **Lead Score 0–100:** Fit ≤40 + Engagement ≤40 + Señales comerciales ≤20. Rangos: 0–39 frío · 40–69 nurturing · 70–84 potencial MQL · 85–100 alta.
- **MQL:** Lead Score ≥70 + ICP válido. **SQL:** Lead Score + ICP + intención comercial (85 puntos no implican SQL).
- **Account Score 0–100:** relevancia comercial, escala, exposición EUDR/internacional, potencial estratégico. 60–79 ABM ligero · ≥80 ABM eligible. Account Score ≠ ABM Tier.
- **Dimensiones separadas:** Lead Score · Account Score · Account Engagement · ABM Tier · Engagement Status · Lifecycle · Opportunity Stage.
- Diagnóstico: `MIN(score, 100)`; ningún punto sin decisión que lo justifique; **Gap ≠ oportunidad** (oportunidad = Gap + Fit + Intención).
- **Sin score decay en V1.0.** Se mantienen Lead Score, Last Meaningful Engagement y Engagement Status por separado.

## 7. Prioridad (motor)
`MARKETING_SUPPRESSED → STOP` · Intención crítica / ventas activas → WF-04 · ABM prioritario → WF-05 · SQL → WF-04 · MQL → WF-03/BOFU · Nurturing → WF-02 · Inactivo → WF-06. Una condición superior interrumpe un workflow inferior.

## 8. Workflows
| WF | Función | Unidad | Reglas clave |
|---|---|---|---|
| WF-01 | Captación y registro | Contacto + Cuenta | Validar → deduplicar (email) → contacto → cuenta → ICP → scoring inicial → segmentación → routing |
| WF-02 | Nurturing educativo | Contacto | 30 días · máx. 1 comunicación cada 3 días · email principal · contenido por segmento · caps anti-inflado |
| WF-03 | Diagnóstico | Contacto + Cuenta | 6 bloques (operación, cadena, geolocalización, evidencia/EUDR, tecnología, necesidad). Mide situación; el scoring decide prioridad. No certifica EUDR |
| WF-04 | Conversión BOFU | Contacto + Oportunidad | Trigger `DEMO_REQUESTED` → pausa nurturing, CRM, handoff, asignación, notificación. SLA ≤4 h hábiles. Demo requested ≠ scheduled ≠ completed ≠ oportunidad |
| WF-05 | ABM | Cuenta | Entrada: Account Score ≥80, Tier 1 manual o señal estratégica. Tiers 1–3. Buying committee, Account Coverage, Account Engagement (no suma de lead scores). Puede convivir con WF-04 |
| WF-06 | Re-engagement | Contacto | 30 días sin engagement significativo · 15 días · 3 comunicaciones (valor, relevancia, confirmación) · sin respuesta → `INACTIVE` (no se borra) |

Segmentos de nurturing: Exportador (trazabilidad + compliance), Procesador (proveedores + lotes + riesgo), Acopiador (consolidación + origen), Cooperativa (productores + digitalización), Comprador europeo (proveedores + due diligence + evidencia), Enterprise (datos + integración + API).

## 9. Consentimiento
`MARKETING_SUPPRESSED` es un estado independiente con prioridad sobre cualquier workflow. WhatsApp/LinkedIn reservados para fases apropiadas y con consentimiento.

## 10. Datos y eventos
Grupos de datos: Contact, Account, Attribution, Workflow, Diagnosis, Sales, Consent.
Eventos normalizados: FORM_SUBMITTED, CONTACT_CREATED, ACCOUNT_ASSOCIATED, EMAIL_CLICKED, CONTENT_DOWNLOADED, PRODUCT_VIEWED, DIAGNOSIS_STARTED, DIAGNOSIS_COMPLETED, MQL_REACHED, COMMERCIAL_INTENT_DETECTED, DEMO_REQUESTED, DEMO_SCHEDULED, DEMO_COMPLETED, DEMO_NO_SHOW, OPPORTUNITY_CREATED, ABM_ACCOUNT_ACTIVATED, ABM_CONTACT_ENGAGED, ABM_MEETING_CREATED, REENGAGEMENT_STARTED, CONTACT_REACTIVATED, CONTACT_INACTIVE, MARKETING_UNSUBSCRIBED, MARKETING_SUPPRESSED.

## 11. Dashboards (no mezclar unidades)
- **Inbound:** 100 leads → 20 calificados → 10 demo requested → scheduled → completed → oportunidad → piloto → cliente.
- **ABM:** 10–15 cuentas → investigadas → contactos → coverage → engaged → conversaciones → reuniones → oportunidades → pilotos.

## 12. Fase 5 — Herramientas (pendiente)
Evaluar contra 14 bloques: CRM Contact–Account · Lead + Account Score · Workflows · Formularios/landings · Email · Diagnóstico/campos · Handoff/pipeline/SLA · ABM · Consentimiento/suppression · UTM/eventos/atribución · API/webhooks · Dashboards · Coste/escalabilidad · Complejidad.
Requisitos Críticos / Altos / Deseables; un gap crítico no se esconde tras un promedio. Comparar Suite única vs Stack integrado vs Híbrida en horizontes Lean/MVP → Growth → Enterprise-ready. Candidatos sin seleccionar: HubSpot, ActiveCampaign, Salesforce, Zoho, Make, Zapier, ManyChat y otros.
