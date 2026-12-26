# QA local de correos del CRM — 2026-12-26T06:41:44.794Z

Corrida `my41x8pm`. Buzón local Mailpit (http://localhost:8025); ningún correo salió a internet.

- Comprobaciones de flujo: **58/58** correctas
- Correos enviados por SMTP y revisados: **64/64** sin problemas
- Plantillas cubiertas: **47/47**
- Enviadas en el paso de cobertura (acción manual o caso poco frecuente, con datos de ejemplo): n02_exportador, n06_exportador, n02_procesador, n06_procesador, n06_cooperativa, n02_comprador, n06_comprador, n02_enterprise, n06_enterprise, b1_diagnostico, b1_demo, b2, campana, d1_diagnostico, t1_demo_recorrido

## Flujos

| Escenario | Comprobación | Resultado | Detalle |
|---|---|---|---|
| recurso | sin confirmar no hay descarga | OK |  |
| recurso | sin confirmar no entra al CRM | OK |  |
| recurso | llega el correo de confirmación (vf1) | OK |  |
| recurso | el correo trae el enlace de confirmación | OK |  |
| recurso | la página de confirmación responde | OK | Su recurso está listo |
| recurso | tras confirmar aparece la descarga | OK |  |
| recurso | bienvenida w0 | OK |  |
| recurso | entrega del recurso n00 | OK |  |
| recurso | nurturing n01 | OK |  |
| recurso | nurturing n02_acopiador | OK |  |
| recurso | nurturing n03 | OK |  |
| recurso | nurturing n04 | OK |  |
| recurso | nurturing n05 | OK |  |
| recurso | nurturing n06_acopiador | OK |  |
| recurso | nurturing n07 | OK |  |
| recurso | nurturing n08 | OK |  |
| recurso | nurturing n09 | OK |  |
| recurso | re-engagement r1 | OK |  |
| recurso | re-engagement r2 | OK |  |
| recurso | re-engagement r3 | OK |  |
| contacto | llega el correo de confirmación (vf1) | OK |  |
| contacto | el correo trae el enlace de confirmación | OK |  |
| contacto | la página de confirmación responde | OK | Su mensaje está confirmado |
| contacto | bienvenida w0 | OK |  |
| contacto | confirmación de contacto c1 | OK |  |
| contacto | sin consentimiento no recibe nurturing | OK |  |
| demo-guiada | llega el correo de confirmación (vf1) | OK |  |
| demo-guiada | el correo trae el enlace de confirmación | OK |  |
| demo-guiada | la página de confirmación responde | OK | Su solicitud de demostración está confirmada |
| demo-guiada | bienvenida w0 con botón al diagnóstico | OK |  |
| demo-guiada | confirmación de la demo d1 | OK |  |
| demo-guiada | no duplica con d1_diagnostico | OK |  |
| demo-guiada | agenda de la reunión d2 | OK |  |
| demo-guiada | recordatorio d3 | OK |  |
| demo-guiada | correo del comercial d4 | OK |  |
| demo-guiada | correo del comercial cierre | OK |  |
| demo-guiada | correo del comercial d5 | OK |  |
| autoservicio | sin aceptar las condiciones no avanza | OK |  |
| autoservicio | llega el correo de confirmación (vf1) | OK |  |
| autoservicio | el correo trae el enlace de confirmación | OK |  |
| autoservicio | la página de confirmación responde | OK | Diana, este es el estado de su trazabilidad |
| autoservicio | resultado del diagnóstico dg1 (bienvenida) | OK |  |
| autoservicio | no recibe w0 además de dg1 | OK |  |
| autoservicio | decisión de la demo | OK | A · PROVISIONADA |
| autoservicio | acceso t0 | OK |  |
| autoservicio | el enlace de t0 abre Terra Link para crear la contraseña | OK | http://localhost:3000 |
| autoservicio | t1_demo_recordatorio | OK |  |
| autoservicio | t2_demo_caso | OK |  |
| autoservicio | t3_demo_vence | OK |  |
| autoservicio | «Pedir 2 días más» desde el correo T3 | OK | Listo. Su demo se extendió 2 días, hasta el sábado, 2 de enero de 2027. Puede seguir usándola con el mismo acceso. |
| autoservicio | fin de la demo t4 | OK |  |
| diagnostico | llega el correo de confirmación (vf1) | OK |  |
| diagnostico | el correo trae el enlace de confirmación | OK |  |
| diagnostico | la página de confirmación responde | OK | Pablo, este es el estado de su trazabilidad |
| diagnostico | resultado del diagnóstico dg1 | OK |  |
| diagnostico | entra al embudo (WF-02 o WF-03) | OK | n02_cooperativa,n01,vf1,dg1,n03 |
| diagnostico | tras darse de baja no recibe más marketing | OK | 5 → 5 |
| seguridad | sexto envío desde la misma IP → 429 | OK | 429,429,429,429,429,429 |

## Correos

| Plantilla | Para | Asunto | Resultado |
|---|---|---|---|
| vf1 | r…@cacaorecurso.qa-my41x8pm.test | Confirme su correo para descargar el recurso | OK |
| vf1 | c…@exportadoracontacto.qa-my41x8pm.test | Confirme su correo para enviar su mensaje | OK |
| t3_demo_vence | d…@exportadoraautoservicio.qa-my41x8pm.test | Su demo vence mañana, Diana | OK |
| n02_exportador | p…@fincaproductor.qa-my41x8pm.test | Cuando el comprador pide el origen de un lote | OK |
| n04 | r…@cacaorecurso.qa-my41x8pm.test | Lotes que no pierden su origen | OK |
| t4_demo_fin | d…@exportadoraautoservicio.qa-my41x8pm.test | Terminó su demo de Terra Link | OK |
| w0_bienvenida | r…@cacaorecurso.qa-my41x8pm.test | Rita, le damos la bienvenida a Terra Link | OK |
| n00 | r…@cacaorecurso.qa-my41x8pm.test | Aquí tiene: Checklist de preparación EUDR | OK |
| n02_procesador | p…@fincaproductor.qa-my41x8pm.test | Lo que se pierde entre la recepción y el producto | OK |
| n06_procesador | p…@fincaproductor.qa-my41x8pm.test | Proveedores, lotes y riesgo en el mismo lugar | OK |
| n06_cooperativa | p…@fincaproductor.qa-my41x8pm.test | Parcelas georreferenciadas desde el primer registro | OK |
| n02_acopiador | r…@cacaorecurso.qa-my41x8pm.test | El origen se decide en la recepción | OK |
| n02_comprador | p…@fincaproductor.qa-my41x8pm.test | Proveedores distintos, formatos distintos | OK |
| n06_comprador | p…@fincaproductor.qa-my41x8pm.test | Un expediente estructurado por lote | OK |
| n03 | r…@cacaorecurso.qa-my41x8pm.test | Punto o polígono: cómo registrar bien una parcela | OK |
| r1 | r…@cacaorecurso.qa-my41x8pm.test | Un recurso que quizá no vio | OK |
| r2 | r…@cacaorecurso.qa-my41x8pm.test | ¿Sigue siendo una prioridad para Cacao Recurso QA MY41X8PM? | OK |
| r3 | r…@cacaorecurso.qa-my41x8pm.test | ¿Seguimos escribiéndole? | OK |
| int_alerta | a…@local.test | SLA vencido · Exportadora Contacto QA MY41X8PM | OK |
| n02_cooperativa | p…@fincaproductor.qa-my41x8pm.test | Sus socios, sus fincas, un solo registro | OK |
| n01 | r…@cacaorecurso.qa-my41x8pm.test | La pregunta que su comprador va a hacer | OK |
| n05 | r…@cacaorecurso.qa-my41x8pm.test | EUDR: lo que sí le toca hacer desde Ecuador | OK |
| n06_acopiador | r…@cacaorecurso.qa-my41x8pm.test | Consolidar sin perder el origen | OK |
| n07 | r…@cacaorecurso.qa-my41x8pm.test | Qué documento va con cada dato | OK |
| n08 | r…@cacaorecurso.qa-my41x8pm.test | 6 minutos para saber dónde está su trazabilidad | OK |
| n09 | r…@cacaorecurso.qa-my41x8pm.test | ¿Lo revisamos juntos, Rita? | OK |
| int_handoff | a…@local.test | Nuevo lead WF-04 · Exportadora Contacto QA MY41X8PM (Exportador, Unión Europea) | OK |
| int_alerta | a…@local.test | Reasignar · Exportadora Contacto QA MY41X8PM | OK |
| int_demo | a…@local.test | Demo · Exportadora Autoservicio QA MY41X8PM · Sin ingreso a las 48 horas de otorgada. Conviene llamar. | OK |
| t2_demo_caso | d…@exportadoraautoservicio.qa-my41x8pm.test | Cómo lo resuelve un Comprador / importador con Terra Link | OK |
| w0_bienvenida | c…@exportadoracontacto.qa-my41x8pm.test | Carlos, le damos la bienvenida a Terra Link | OK |
| c1 | c…@exportadoracontacto.qa-my41x8pm.test | Recibimos su mensaje | OK |
| int_alerta | a…@local.test | SLA vencido · Exportadora Autoservicio QA MY41X8PM | OK |
| vf1 | d…@exportadoraguiada.qa-my41x8pm.test | Confirme su correo para confirmar su demostración | OK |
| int_handoff | a…@local.test | Nuevo lead WF-04 · Exportadora Guiada QA MY41X8PM (Exportador, Unión Europea) | OK |
| n01 | p…@fincaproductor.qa-my41x8pm.test | La pregunta que su comprador va a hacer | OK |
| w0_bienvenida | d…@exportadoraguiada.qa-my41x8pm.test | Dora, le damos la bienvenida a Terra Link | OK |
| d1 | d…@exportadoraguiada.qa-my41x8pm.test | Recibimos su solicitud de demostración | OK |
| vf1 | d…@exportadoraautoservicio.qa-my41x8pm.test | Confirme su correo para ver su diagnóstico | OK |
| d2 | d…@exportadoraguiada.qa-my41x8pm.test | Demostración de Terra Link · sábado, 26 de diciembre de 2026, 21:42 | OK |
| d4 | d…@exportadoraguiada.qa-my41x8pm.test | ¿Buscamos otra hora, Dora? | OK |
| cierre | d…@exportadoraguiada.qa-my41x8pm.test | Cierro su solicitud por ahora | OK |
| d5 | d…@exportadoraguiada.qa-my41x8pm.test | Resumen de la demostración y próximo paso | OK |
| t0_demo_acceso | d…@exportadoraautoservicio.qa-my41x8pm.test | Diana, su demo de Terra Link está lista (5 días) | OK |
| d3 | d…@exportadoraguiada.qa-my41x8pm.test | Mañana: demostración de Terra Link a las 21:42 | OK |
| t1_demo_recordatorio | d…@exportadoraautoservicio.qa-my41x8pm.test | Diana, su demo le espera hasta el miércoles, 30 de diciembre de 2026 | OK |
| int_handoff | a…@local.test | Nuevo lead WF-04 · Exportadora Autoservicio QA MY41X8PM (Exportador, Unión Europea) | OK |
| dg1 | d…@exportadoraautoservicio.qa-my41x8pm.test | Le damos la bienvenida: el resultado de su diagnóstico de trazabilidad | OK |
| n06_exportador | p…@fincaproductor.qa-my41x8pm.test | Del embarque a la parcela, en un expediente | OK |
| int_demo | a…@local.test | Demo · Exportadora Autoservicio QA MY41X8PM · Demo otorgada (A, 5 días). Se envió el acceso. | OK |
| int_alerta | a…@local.test | Reasignar · Exportadora Autoservicio QA MY41X8PM | OK |
| d1 | d…@exportadoraautoservicio.qa-my41x8pm.test | Recibimos su solicitud de demostración | OK |
| int_alerta | a…@local.test | Demo extendida 2 días a pedido · Exportadora Autoservicio QA MY41X8PM | OK |
| vf1 | p…@fincaproductor.qa-my41x8pm.test | Confirme su correo para ver su diagnóstico | OK |
| dg1 | p…@fincaproductor.qa-my41x8pm.test | Le damos la bienvenida: el resultado de su diagnóstico de trazabilidad | OK |
| n03 | p…@fincaproductor.qa-my41x8pm.test | Punto o polígono: cómo registrar bien una parcela | OK |
| n02_enterprise | p…@fincaproductor.qa-my41x8pm.test | La trazabilidad fuera de sus sistemas | OK |
| n06_enterprise | p…@fincaproductor.qa-my41x8pm.test | API, auditoría y datos aislados por organización | OK |
| b1_diagnostico | p…@fincaproductor.qa-my41x8pm.test | Ana, ¿en qué punto está la trazabilidad de Exportadora Ejemplo S.A.? | OK |
| b1_demo | p…@fincaproductor.qa-my41x8pm.test | Su diagnóstico, aplicado a un lote de Exportadora Ejemplo S.A. | OK |
| b2 | p…@fincaproductor.qa-my41x8pm.test | Del embarque a la parcela, con su propio caso | OK |
| campana | p…@fincaproductor.qa-my41x8pm.test | Novedades de Terra Link (prueba QA) | OK |
| d1_diagnostico | p…@fincaproductor.qa-my41x8pm.test | Un paso más para su demo de Terra Link | OK |
| t1_demo_recorrido | p…@fincaproductor.qa-my41x8pm.test | Tres pasos para aprovechar su demo, Ana | OK |