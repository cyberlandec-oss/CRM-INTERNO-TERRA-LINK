# Lead Scoring y embudo desde el sitio — 2026-12-27T00:25:19.491Z

**Resultado: APROBADA** (30/30 comprobaciones). Todo en local; correos a Mailpit.
Reglas comprobadas (MKT-00 §6–§7): Lead Score = Fit ≤40 (formulario + diagnóstico ≤25) + Engagement ≤40 + Comercial ≤20 · MQL = score ≥ 70 + ICP · SQL = ICP + intención comercial (score ≥ 50) · intención crítica → WF-04.

## Dónde queda cada lead

| Caso | Fit (form+diag) | Engagement | Comercial | Lead Score | Ciclo de vida | Workflow | Handoff |
|---|---|---|---|---|---|---|---|
| 1 · Evaluación desde la Home | 40 (40+8) | 20 | 11 | **71** | MQL | WF-03 | — |
| 2 · Evaluación + solicitud de demo | 40 (40+8) | 20 | 20 | **80** | SQL | WF-04 | SOLICITADA |
| 3 · Solo solicitud de demo | 38 (38+0) | 0 | 12 | **50** | SQL | WF-04 | SOLICITADA |
| 1b · Evaluación con señales de compra | 40 (40+8) | 20 | 16 | **76** | SQL | WF-04 | SOLICITADA |
| 4 · Productor fuera del ICP | 36 (28+8) | 20 | 0 | **56** | LEAD | WF-02 | — |

## Comprobaciones

| Caso | Comprobación | Resultado | Detalle |
|---|---|---|---|
| 1 · Evaluación desde la Home | el botón «Evaluar mi trazabilidad» de la Home abre el diagnóstico | OK |  |
| 1 · Evaluación desde la Home | confirma su correo desde el mensaje recibido | OK |  |
| 1 · Evaluación desde la Home | Lead Score = Fit + Engagement + Comercial con sus topes | OK | 71 = Fit 40 (form 40 + diag 8) + Eng 20 + Com 11 |
| 1 · Evaluación desde la Home | registra diagnóstico iniciado y completado (+5 y +15 de engagement) | OK |  |
| 1 · Evaluación desde la Home | el diagnóstico aporta Fit (máx. 25) además del formulario | OK | diag 8 |
| 1 · Evaluación desde la Home | sin pedir demo no hay intención comercial ni SQL | OK |  |
| 1 · Evaluación desde la Home | ciclo de vida según la regla MQL = score ≥ 70 + ICP | OK | MQL con 71 |
| 1 · Evaluación desde la Home | queda en el workflow que corresponde (nurturing o BOFU, no ventas) | OK | WF-03 |
| 2 · Evaluación + solicitud de demo | confirma su correo desde el mensaje recibido | OK |  |
| 2 · Evaluación + solicitud de demo | Lead Score = Fit + Engagement + Comercial con sus topes | OK | 80 = Fit 40 (form 40 + diag 8) + Eng 20 + Com 20 |
| 2 · Evaluación + solicitud de demo | un solo contacto: el formulario actualiza el mismo registro | OK |  |
| 2 · Evaluación + solicitud de demo | re-scoring: la demo suma puntos comerciales sobre el diagnóstico | OK | 71 → 80 |
| 2 · Evaluación + solicitud de demo | registra DEMO_REQUESTED con intención comercial | OK |  |
| 2 · Evaluación + solicitud de demo | pasa a SQL (ICP + intención + score ≥ 50) | OK |  |
| 2 · Evaluación + solicitud de demo | se abre el handoff al comercial y entra en WF-04 | OK | SOLICITADA · WF-04 |
| 2 · Evaluación + solicitud de demo | la ficha del CRM explica el puntaje por partes | OK |  |
| 3 · Solo solicitud de demo | confirma su correo desde el mensaje recibido | OK |  |
| 3 · Solo solicitud de demo | Lead Score = Fit + Engagement + Comercial con sus topes | OK | 50 = Fit 38 (form 38 + diag 0) + Eng 0 + Com 12 |
| 3 · Solo solicitud de demo | sin diagnóstico no hay Fit de diagnóstico ni engagement de diagnóstico | OK |  |
| 3 · Solo solicitud de demo | la demo suma +12 comercial (intención crítica) | OK |  |
| 3 · Solo solicitud de demo | ciclo de vida según la regla (SQL si ICP + intención + score ≥ 50) | OK | SQL con 50 |
| 3 · Solo solicitud de demo | intención crítica → WF-04 sin importar el score (MKT-00 §7) | OK | SOLICITADA · WF-04 |
| 1b · Evaluación con señales de compra | confirma su correo desde el mensaje recibido | OK |  |
| 1b · Evaluación con señales de compra | Lead Score = Fit + Engagement + Comercial con sus topes | OK | 76 = Fit 40 (form 40 + diag 8) + Eng 20 + Com 16 |
| 1b · Evaluación con señales de compra | «comparamos alternativas ahora» marca intención comercial | OK |  |
| 1b · Evaluación con señales de compra | pasa a SQL y a revisión de ventas (WF-04) aunque no pidió demo | OK | SQL · WF-04 |
| 4 · Productor fuera del ICP | confirma su correo desde el mensaje recibido | OK |  |
| 4 · Productor fuera del ICP | Lead Score = Fit + Engagement + Comercial con sus topes | OK | 56 = Fit 36 (form 28 + diag 8) + Eng 20 + Com 0 |
| 4 · Productor fuera del ICP | el CRM lo marca fuera del ICP | OK |  |
| 4 · Productor fuera del ICP | no pasa a MQL aunque sume puntos (MQL exige ICP) | OK | 56 puntos · LEAD |