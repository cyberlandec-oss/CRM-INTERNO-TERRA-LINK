% Plantillas comerciales: informe de diagnóstico, propuesta y piloto, webinar
%% Completa MKT-01 §2.3 y §2.4 · v1.0 · 5 de octubre de 2026 · los textos entre corchetes se completan por cliente; las condiciones económicas quedan pendientes hasta definir precios

## Contenido

| Plantilla | Para qué | Cuándo se usa |
|---|---|---|
| 1. Informe de resultados del diagnóstico | Lo que recibe el prospecto por correo después de completar /diagnostico | WF-03, en las 24 horas siguientes al diagnóstico |
| 2. Propuesta comercial y de piloto | Documento que se envía tras la demo cuando hay oportunidad | WF-04, después de `OPPORTUNITY_CREATED` |
| 3. Guion de webinar o demo grabada | Sesión de 30 minutos para captar y educar | Diciembre de 2026 (antes del 30-12) y enero de 2027 |

**Reglas de lenguaje para las tres:** Terra Link organiza la información para la debida diligencia; no certifica, no garantiza cumplimiento del EUDR y no sustituye la evaluación del operador. Solo capacidades disponibles hoy; lo demás, «en desarrollo».

# 1. Informe de resultados del diagnóstico

Se envía por correo (plantilla de email de la marca) y puede adjuntarse como PDF. Los datos salen del resultado que calcula el servidor (`/api/diagnosis`).

## 1.1 Correo de envío

| Campo | Texto |
|---|---|
| Asunto | Su diagnóstico de trazabilidad, {{nombre}} |
| Preheader | Su resultado por bloque y por dónde empezar. |
| Botón | {{boton_siguiente_paso}} (ver tabla 1.5) |

> Hola, {{nombre}}:
>
> Gracias por completar el diagnóstico de trazabilidad de {{empresa}}. Le dejo su resultado por bloque y las dos recomendaciones por las que conviene empezar.
>
> Recuerde que es una lectura orientativa según sus respuestas: muestra qué tiene organizado hoy, no evalúa ni certifica el cumplimiento del EUDR.
>
> Si quiere revisarlo con nosotros, responda a este correo o escríbanos por WhatsApp al +593 98 778 1303.
>
> {{responsable}} · AG TECH EC · Av. de los Shyris N35-174 y Suecia, Quito · Tel. +593 2 515 5524

## 1.2 Estructura del informe

1. **Portada:** «Diagnóstico de trazabilidad · {{empresa}} · {{fecha}}».
2. **Resumen en una frase:** «Su punto más fuerte es {{bloque_mas_fuerte}}; donde más conviene avanzar es {{bloque_mas_debil}}».
3. **Resultado por bloque** (tabla 1.3).
4. **Por dónde empezar:** las 2 recomendaciones de los bloques más débiles (tabla 1.4).
5. **Su próximo paso** (tabla 1.5).
6. **Aviso:** «Lectura orientativa. No evalúa ni certifica el cumplimiento de ninguna norma. La evaluación y la declaración de debida diligencia corresponden al operador».
7. **Contacto:** oficina, teléfono, WhatsApp y agtech.ec.

## 1.3 Resultado por bloque

| Bloque | Su nivel | Qué significa |
|---|---|---|
| Trazabilidad de la cadena | {{nivel_B}} | Si puede relacionar cada lote con las entregas, productores y parcelas que lo forman |
| Geolocalización de parcelas | {{nivel_C}} | Si sus parcelas tienen coordenadas o polígonos guardados en un formato estándar |
| Evidencia y preparación | {{nivel_D}} | Si los documentos están vinculados a lo que respaldan y si tiene criterios de riesgo escritos |
| Herramientas y datos | {{nivel_E}} | Si la información vive en un sistema o en archivos sueltos y personas clave |

**Cómo se lee cada nivel:**

| Nivel | Puntuación del bloque | Lectura |
|---|---|---|
| Inicial | Menos del 34 % | La información existe en parte, pero no permite responder a un comprador sin reconstruirla. |
| En desarrollo | Del 34 % al 66 % | Hay una base. Faltan vínculos o constancia para que la respuesta sea rutinaria. |
| Avanzado | 67 % o más | La información está ordenada. El trabajo es mantenerla y poder exportarla. |

## 1.4 Recomendaciones (se muestran las 2 de los bloques más débiles)

| Bloque | Recomendación | Recurso |
|---|---|---|
| Trazabilidad de la cadena | **Vincule lotes con entregas y parcelas.** Registre de qué entregas se forma cada lote y las pérdidas por etapa. Es la base para reconstruir un embarque hasta su origen. | Guía práctica de trazabilidad |
| Geolocalización | **Complete la geolocalización de sus parcelas.** Levante puntos y polígonos en campo con un formato estándar y guárdelos en un solo lugar, vinculados a cada productor. | Guía práctica (buenas prácticas de geolocalización) |
| Evidencia | **Ordene la evidencia y el riesgo.** Vincule cada documento a la entrega, parcela o lote que respalda, y escriba los criterios con los que evalúa a sus proveedores. | Checklist de preparación EUDR |
| Herramientas | **Saque la trazabilidad de las hojas sueltas.** Cuando la información depende de archivos dispersos o de una persona, cada solicitud de un comprador se vuelve un proyecto. | Soluciones por tipo de organización |

## 1.5 Próximo paso según la intención declarada

| Próximo paso (bloque F) | Texto | Botón |
|---|---|---|
| Piloto | Registramos su interés en un piloto. Le contactaremos para revisar su operación y definir el alcance. | Agendar la conversación |
| Demo | Registramos su solicitud. Le contactaremos para coordinar una demostración centrada en las brechas de este diagnóstico. | Elegir fecha para la demo |
| Conversación | Registramos su interés en conversar. Revisaremos sus respuestas antes de llamarle. | Proponer un horario |
| Información | Cuando quiera ver cómo cerrar estas brechas con su propia operación, solicite una demostración. | Solicitar una demostración |

# 2. Propuesta comercial y de piloto

Se envía después de la demo, solo cuando hay oportunidad (necesidad + encaje + siguiente paso con fecha). Extensión: 4–6 páginas.

## 2.1 Estructura

**Portada:** «Propuesta para {{empresa}} · Trazabilidad del cacao con Terra Link · {{fecha}} · Válida hasta {{fecha_validez}}».

**1. Lo que entendimos de su operación**

> {{empresa}} {{descripcion_operacion}}: [actividad en la cadena, volumen aproximado, número de productores o proveedores, centros de acopio o plantas, mercados de destino].
>
> Hoy, {{situacion_actual}}: [cómo registran productores, parcelas, entregas y lotes; qué les piden sus compradores; resultado del diagnóstico si lo hicieron].
>
> Lo que quieren lograr: {{objetivos}} [por ejemplo: responder en horas a la solicitud de origen de sus compradores europeos antes de la temporada {{temporada}}].

**2. Lo que proponemos**

> Implementar Terra Link en {{alcance}} [un centro de acopio / una línea de producto / toda la operación] para que cada embarque pueda reconstruirse hasta sus parcelas y exportarse en un expediente de debida diligencia.

**3. Qué incluye**

| Componente | Detalle | Incluido |
|---|---|---|
| Configuración de la organización | Usuarios, roles y datos de la organización | Sí |
| Carga inicial | Productores y parcelas de {{alcance}} [formato de entrega de datos acordado; la importación masiva desde Excel no está disponible todavía] | {{carga_inicial}} |
| Registro operativo | Entregas, lotes, etapas de procesamiento y embarques | Sí |
| Riesgo y expediente | Evaluación de riesgo, mitigación, verificación y exportación en PDF, JSON y GeoJSON | Sí |
| Capacitación | {{horas_capacitacion}} horas para {{numero_usuarios}} usuarios | Sí |
| Soporte | {{canal_soporte}} en horario {{horario}} | Sí |
| Integración por API | Solo si se acuerda en un anexo técnico | {{integracion}} |

**4. Lo que no incluye** (decirlo por escrito)

- Presentación de declaraciones ante autoridades.
- Certificación de cumplimiento EUDR u origen libre de deforestación.
- Verificación en terreno de las parcelas.
- Captura móvil sin conexión (en desarrollo).

**5. Plan de trabajo**

| Semana | Actividad | Responsable AG TECH EC | Responsable {{empresa}} |
|---|---|---|---|
| 1 | Arranque, configuración y entrega de datos iniciales | {{responsable}} | {{contraparte}} |
| 2 | Carga de productores y parcelas; validación de geometrías | | |
| 3 | Registro de entregas y lotes de la semana; capacitación | | |
| 4 | Primer expediente exportado y revisión con su comprador (opcional) | | |
| … | {{semanas_adicionales}} | | |

**6. Criterios de éxito del piloto** (medibles, acordados antes de empezar)

| Criterio | Meta | Cómo se mide |
|---|---|---|
| Productores y parcelas registrados en el alcance | {{meta_productores}} % | Conteo en la plataforma |
| Parcelas con geometría válida (punto o polígono según superficie) | {{meta_parcelas}} % | Validación del sistema |
| Entregas del periodo vinculadas a productor y parcela | {{meta_entregas}} % | Conteo en la plataforma |
| Tiempo para reconstruir un embarque hasta sus parcelas | Menos de {{meta_horas}} horas | Prueba al final del piloto |
| Expediente exportado y revisado | Al menos {{meta_expedientes}} | Expedientes en estado «listo» |

**7. Inversión** — *pendiente: completar cuando exista el modelo de precios*

| Concepto | Valor |
|---|---|
| Piloto ({{duracion_piloto}}) | [precio o condición del piloto] |
| Suscripción posterior | [precio por plan / variable: productores, volumen, usuarios] |
| Implementación y carga inicial | [precio o incluido] |
| Integración por API (opcional) | [según anexo técnico] |
| Forma de pago | [condiciones] |

**8. Protección de datos**

> AG TECH EC trata los datos como encargado por cuenta de {{empresa}} conforme a la LOPDP. Los datos de cada organización están aislados y cada evento queda en un registro de solo anexado. [Adjuntar acuerdo de tratamiento de datos].

**9. Próximo paso**

> Si la propuesta le parece adecuada, agendemos el arranque para el {{fecha_arranque}}. Contacto: {{responsable}} · Tel. +593 2 515 5524 · WhatsApp +593 98 778 1303 · Av. de los Shyris N35-174 y Suecia, Quito.

## 2.2 Lista de control antes de enviar

- [ ] La sección 1 usa palabras del cliente (de la llamada de descubrimiento y la demo).
- [ ] El alcance es acotado y alcanzable en el tiempo del piloto.
- [ ] Los criterios de éxito tienen números y forma de medirlos.
- [ ] La sección 4 dice claramente lo que no incluye.
- [ ] Precios aprobados por Dirección.
- [ ] Revisada por una segunda persona.

# 3. Guion de webinar o demo grabada (30 minutos)

**Título propuesto:** «EUDR desde el origen: cómo reconstruir un embarque de cacao hasta sus parcelas».
**Fechas sugeridas:** martes 9 de diciembre de 2026 (en vivo) y versión grabada para enero de 2027.
**Registro:** formulario de 8 campos con `utm_campaign=in_webinar_eudr_2026q4`; los asistentes entran en WF-02.

| Minuto | Bloque | Contenido | Material |
|---|---|---|---|
| 0–3 | Bienvenida | Quiénes somos, objetivo de la sesión, aviso de grabación y de que no es asesoría legal | Diapositiva 1 de la presentación comercial |
| 3–10 | Lo esencial de la EUDR | Fechas vigentes, quién declara, qué pedirá el comprador, fecha de corte, riesgo estándar de Ecuador | Diapositiva 3 · página /eudr |
| 10–15 | Los 3 errores más comunes | Geolocalización, lotes que pierden el origen, evidencia suelta | Carruseles 1 y 2 |
| 15–25 | Demostración | Del embarque al lote, entregas, productores y parcelas; balance por etapa; riesgo; expediente PDF, JSON y GeoJSON | Cuenta de demostración con datos de ejemplo |
| 25–28 | Qué incluye hoy y qué no | Alcance honesto | Diapositiva 10 |
| 28–30 | Cierre | Checklist, diagnóstico y demo con su caso; preguntas | Diapositiva 13 |

**Frases de apertura:**

> Buenos días. Soy {{responsable}}, de AG TECH EC. En 30 minutos vamos a ver qué pide el reglamento europeo de productos libres de deforestación, los errores que más vemos en las cadenas de cacao y, con datos de ejemplo, cómo se reconstruye un embarque hasta sus parcelas. Esta sesión es informativa y no es asesoría legal.

**Frases de cierre:**

> Si quiere saber en qué punto está su operación, el diagnóstico gratuito toma 6 minutos en agtech.ec/diagnostico. Y si prefiere verlo con uno de sus lotes, agendemos una demostración. Les enviaremos la grabación y el checklist por correo.

**Después del webinar:**

- Correo a asistentes en 24 horas: grabación, checklist y enlace al diagnóstico.
- Correo a inscritos que no asistieron: grabación y diagnóstico.
- Registrar asistencia como evento de engagement (+3, una vez).
