# MKT-05 — Diagnóstico de trazabilidad (WF-03)

**Paquete 4 de MKT-01** · **Fecha:** 2026-10-04 · **Estado:** implementado en `/diagnostico` · **Fuente única:** `apps/marketing/src/lib/diagnosis/questions.ts` y `score.ts` (este documento se genera desde ahí)

## 1. Principios

- **El diagnóstico mide la situación; el scoring decide la prioridad.** El prospecto ve solo su madurez por bloque y recomendaciones. Los puntajes van al CRM.
- **No certifica cumplimiento EUDR.** El resultado se presenta como “lectura orientativa”.
- **Ningún punto sin decisión que lo justifique** (tabla §4).
- **Gap ≠ oportunidad.** Oportunidad = brechas (≥ 3 respuestas en nivel 0) + Fit (≥ 8) + intención comercial.
- **El servidor recalcula todo.** El cliente nunca envía puntajes.
- `MIN(score, tope)` en cada dimensión.

## 2. Flujo

```text
Introducción (6 bloques, 20 preguntas, 6–8 min)
  → Bloques A–F (una pantalla por bloque, borrador en la sesión)
  → Contacto (8 campos + consentimiento)
  → /api/diagnosis: valida · recalcula · registra eventos CRM
  → Resultado: madurez B–E · 1–2 recomendaciones · siguiente paso · WhatsApp
```

## 3. Cuestionario

### Bloque A — Su operación

*Para dimensionar su caso. Use valores aproximados.*

**a1_volumen** — ¿Cuánto cacao gestiona su organización al año?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Menos de 50 toneladas | — | Escala +3 | — |
| Entre 50 y 500 toneladas | — | Escala +8, Fit +3 | — |
| Entre 500 y 2 000 toneladas | — | Escala +12, Fit +5 | — |
| Más de 2 000 toneladas | — | Escala +15, Fit +6 | — |
| No lo sé | — | — | — |

**a2_proveedores** — ¿Con cuántos productores o proveedores trabaja?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Menos de 50 | — | Escala +2 | — |
| Entre 50 y 500 | — | Escala +5, Fit +2 | — |
| Entre 500 y 2 000 | — | Escala +8, Fit +3 | — |
| Más de 2 000 | — | Escala +10, Fit +4 | — |

**a3_instalaciones** — ¿Cuántos centros de acopio o plantas opera?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Ninguno (no recibo cacao directamente) | — | — | — |
| Uno | — | Estrat. +2 | — |
| Entre 2 y 5 | — | Estrat. +5 | — |
| Más de 5 | — | Estrat. +7 | — |

### Bloque B — Su cadena de suministro · madurez: *Trazabilidad de la cadena*

*Qué etapas maneja y hasta dónde puede reconstruir el recorrido.*

**b1_etapas** — ¿Qué etapas maneja directamente? (puede marcar varias) *(múltiple)*

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Acopio o recepción | — | Relev. +4 | — |
| Fermentación y secado | — | Relev. +4 | — |
| Procesamiento industrial (pasta, manteca, polvo, chocolate) | — | Relev. +4, Estrat. +3 | — |
| Exportación | — | Relev. +8, Fit +4 | — |
| Importación o compra internacional | — | Relev. +8, Fit +4 | — |

**b2_lotes** — ¿Puede relacionar cada lote con las entregas que lo componen?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Sí, en todos los lotes | 2 | — | — |
| En algunos lotes | 1 | — | — |
| No | 0 | — | — |

**b3_atras** — Desde un embarque, ¿puede llegar hasta las parcelas de origen?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Sí, en menos de un día | 2 | — | — |
| Sí, pero toma días o depende de una persona | 1 | — | — |
| No | 0 | — | — |

**b4_adelante** — Desde un productor, ¿puede saber en qué lotes y embarques terminó su cacao?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Sí | 2 | — | — |
| Parcialmente | 1 | — | — |
| No | 0 | — | — |

### Bloque C — Geolocalización · madurez: *Geolocalización de parcelas*

*La ubicación de las parcelas es el dato que más piden los compradores.*

**c1_cobertura** — ¿Qué parte de sus parcelas tiene geolocalización?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Todas, con polígono cuando la parcela lo requiere | 2 | — | — |
| Todas, pero solo con un punto GPS | 1 | — | — |
| Solo una parte | 1 | — | — |
| Ninguna | 0 | — | — |

**c2_almacen** — ¿Dónde guarda esa información?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| En un sistema GIS o una plataforma | 2 | — | — |
| En archivos sueltos (Excel, KML, fotos) | 1 | — | — |
| En papel o no la tenemos | 0 | — | — |

**c3_deforestacion** — ¿Verifica que las parcelas no tengan deforestación posterior a 2020?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Sí, de forma sistemática | 2 | — | — |
| Ocasionalmente o solo en algunas | 1 | — | — |
| No | 0 | — | — |

### Bloque D — Evidencia y EUDR · madurez: *Evidencia y preparación*

*Qué tan expuesta está su operación y qué evidencia tiene lista.*

**d1_ue** — ¿Qué parte de su cacao va a la Unión Europea?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Más de la mitad | — | Expos. +15, Fit +8 | — |
| Entre 10 % y 50 % | — | Expos. +10, Fit +6 | — |
| Menos del 10 % | — | Expos. +4, Fit +2 | — |
| Nada por ahora | — | — | — |

**d2_compradores** — ¿Sus compradores ya le piden información para el EUDR?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Sí, con formato y fechas | — | Expos. +10, Com. +6 | — |
| Lo han mencionado | — | Expos. +5, Com. +3 | — |
| No | — | — | — |

**d3_documentos** — ¿Tiene los documentos de respaldo (tenencia, recepción, verificaciones) vinculados a cada lote?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Sí | 2 | — | — |
| Parcialmente | 1 | — | — |
| No | 0 | — | — |

**d4_riesgo** — ¿Evalúa y documenta el riesgo de sus proveedores y parcelas?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Sí, con criterios escritos | 2 | — | — |
| De manera informal | 1 | — | — |
| No | 0 | — | — |

### Bloque E — Tecnología · madurez: *Herramientas y datos*

*Con qué herramientas trabaja hoy.*

**e1_herramienta** — ¿Con qué registra hoy la trazabilidad?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Papel o cuadernos | 0 | — | — |
| Hojas de cálculo | 1 | — | — |
| Un ERP o sistema contable, sin módulo de trazabilidad | 1 | — | — |
| Una plataforma de trazabilidad | 2 | — | — |

**e2_integracion** — ¿Necesitaría conectar la trazabilidad con otros sistemas (ERP, compras, BI)?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Sí | — | Estrat. +8 | — |
| Quizá más adelante | — | Estrat. +3 | — |
| No | — | — | — |

**e3_evaluando** — ¿Está evaluando herramientas de trazabilidad?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Sí, comparamos alternativas ahora | — | Com. +5, Estrat. +5 | — |
| Lo estamos considerando | — | Com. +2, Estrat. +2 | — |
| No por ahora | — | — | — |

### Bloque F — Su necesidad

*Para proponerle el siguiente paso adecuado.*

**f1_problema** — ¿Cuál es su problema principal hoy?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Responder lo que piden los compradores | — | — | — |
| Geolocalizar parcelas | — | — | — |
| No perder el origen en lotes y procesamiento | — | — | — |
| Ordenar la evidencia y los documentos | — | — | — |
| Evaluar el riesgo de proveedores | — | — | — |
| Integrar datos con otros sistemas | — | — | — |

**f2_plazo** — ¿Para cuándo necesita tenerlo resuelto?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| En menos de 3 meses | — | Com. +5 | — |
| En 3 a 6 meses | — | Com. +3 | — |
| En más de 6 meses | — | Com. +1 | — |
| Sin plazo definido | — | — | — |

**f3_siguiente** — ¿Qué le gustaría hacer después de este diagnóstico?

| Opción | Madurez | Aporte al scoring | Señal |
|---|---|---|---|
| Hablar de un piloto con mi operación | — | Com. +10 | critical_intent, pilot |
| Ver una demostración | — | Com. +8 | critical_intent, demo |
| Conversar con un especialista | — | Com. +5 | conversation |
| Solo recibir información por ahora | — | — | — |

## 4. Por qué puntúa cada dimensión (decisión que habilita)

| Dimensión | Tope | Preguntas | Decisión que habilita |
|---|---|---|---|
| Lead · Fit (delta) | 25 (el CRM aplica el tope total de 40 con el formulario) | a1, a2, b1 (exportación/importación), d1 | Confirmar ICP y pasar a MQL (Lead ≥ 70 + ICP) |
| Lead · Engagement | +15 fijo | diagnóstico completado | Señal fuerte de interés (tope total 40) |
| Lead · Comercial | 20 | d2, e3, f2, f3 | Distinguir SQL de MQL; disparar WF-04 |
| Account · Relevancia | 25 | b1 + tipo de empresa del formulario | Priorizar cuentas del ICP 1 y 2 |
| Account · Escala | 25 | a1, a2 | Elegibilidad ABM y tamaño de la oportunidad |
| Account · Exposición EUDR | 25 | d1, d2 | Urgencia regulatoria del cliente |
| Account · Potencial estratégico | 25 | a3, b1 (industria), e2, e3 | Interés Enterprise/integración; valor de expansión |
| Madurez (no puntúa) | — | b2–b4, c1–c3, d3, d4, e1 | Mostrar brechas al prospecto y orientar la demo |

Los bloques de madurez **no suman puntos**: una operación con muchas brechas no es por eso más prioritaria (Gap ≠ oportunidad).

## 5. Reglas de salida (jerarquía MKT-00 §7)

| Condición | Salida | Eventos CRM |
|---|---|---|
| f3 = demo o piloto | **WF-04** (intención crítica, independiente del score) | DIAGNOSIS_COMPLETED, COMMERCIAL_INTENT_DETECTED, DEMO_REQUESTED |
| Account Score ≥ 80 | **WF-05** (ABM eligible; puede convivir con WF-04) | DIAGNOSIS_COMPLETED |
| f3 = conversar, e3 = evaluando activamente, o plazo < 3 meses con señales comerciales ≥ 8 | Intención comercial → revisión de ventas | + COMMERCIAL_INTENT_DETECTED |
| Resto | **Re-scoring** en el CRM (MQL si Lead ≥ 70 + ICP; si no, WF-02) | DIAGNOSIS_COMPLETED |

### Casos de prueba (ejecutados)

| Perfil | Lead (delta) | Account | Brechas | Salida |
|---|---|---|---|---|
| Exportador > 2 000 t, > 50 % UE, compradores piden con fechas, Excel, evaluando, pide demo | 57 (fit 22 · eng 15 · com 20) | 91 | 2 | WF-04 (+ ABM eligible) |
| Cooperativa 50–500 t, < 10 % UE, papel, solo información | 25 (fit 7 · eng 15 · com 3) | 35 | 8 | Re-scoring → nurturing; **no** es oportunidad pese a 8 brechas |

## 6. Madurez que ve el prospecto

Por bloque B–E: promedio de madurez (0–2) / 2. **Inicial** < 0,34 · **En desarrollo** < 0,67 · **Avanzado** ≥ 0,67. Se muestran 1–2 recomendaciones de los bloques más débiles, cada una con un recurso:

| Bloque | Recomendación | Recurso |
|---|---|---|
| B Trazabilidad de la cadena | Vincule lotes con entregas y parcelas | Guía práctica de trazabilidad |
| C Geolocalización | Complete la geolocalización de sus parcelas | Guía (sección 3) |
| D Evidencia y preparación | Ordene la evidencia y el riesgo | Checklist EUDR |
| E Herramientas y datos | Saque la trazabilidad de las hojas sueltas | Soluciones |

## 7. Informe para el equipo comercial (handoff)

El registro `diagnosis_received` contiene todo lo necesario para la ficha de handoff de WF-04: contacto y cuenta, respuestas completas, madurez por bloque, deltas de Lead Score, Account Score por dimensión, brechas, intención, oportunidad, salida y atribución. Al conectar el CRM (Fase 5), cada pregunta se mapea a un campo personalizado con el mismo identificador (`a1_volumen`, `d1_ue`…).

## 8. Pendientes

- Calibrar pesos y umbrales con los primeros 30 diagnósticos reales (sin cambiar la lógica de salida).
- Los pesos viajan en el código del navegador junto con las opciones; si se considera sensible, separar `score` en un módulo solo de servidor.
- Enviar el resultado por correo cuando exista la herramienta de email (Fase 5).
