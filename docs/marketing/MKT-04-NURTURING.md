# MKT-04 — Nurturing (WF-02) y re-engagement (WF-06)

**Paquete 3 de MKT-01** · **Fecha:** 2026-10-04 · **Estado:** copy v1.0 listo para cargar en la herramienta de email (Fase 5) · **Plantilla:** `docs/marketing/email-template.html` · **Centro de preferencias:** `/preferencias` (implementado)

---

## 1. Reglas de la secuencia

| Regla | Valor |
|---|---|
| Duración | 30 días, 10 correos (días 0, 3, 6 … 27) |
| Frecuencia | Máximo 1 correo automatizado cada 3 días por contacto (suma de todos los workflows) |
| Canal | Email. WhatsApp solo si el contacto lo inició desde la confirmación del formulario |
| **Elegibilidad** | Contacto creado por WF-01 **con opt-in de marketing marcado**, no `MARKETING_SUPPRESSED`, sin WF-04 activo, sin SQL |
| Sin opt-in | Solo recibe el correo 0 (transaccional: entrega de lo que pidió). No entra en la secuencia |
| Segmentación | Núcleo común + módulos por segmento en los correos 2 y 6 (6 variantes, §4) |
| Interrupción | Cualquier condición superior pausa WF-02 de inmediato: demo, diagnóstico con intención, contacto comercial, ABM Tier 1 con estrategia activa, baja |
| Salida a los 30 días | Re-scoring: MQL → invitación a diagnóstico/BOFU; sin engagement significativo → WF-06; resto → contenido mensual |
| Remitente | Persona real del equipo: “[Nombre] · AGRODEVEC”, con respuesta directa habilitada |
| UTM | `utm_source=email&utm_medium=email&utm_campaign=in_nurturing_2026q4&utm_content=email_nXX` |

### Scoring de comportamiento (con topes anti-inflado)

| Señal | Puntos (Engagement) | Tope |
|---|---|---|
| Clic en un correo | +2 | 1 vez por correo; máx. +8 por semana |
| Descarga de un recurso nuevo | +5 | 1 vez por recurso |
| Visita a una landing de solución o a /plataforma | +3 | 1 vez cada 7 días |
| Diagnóstico iniciado | +5 | 1 vez |
| Diagnóstico completado | +15 | 1 vez (lo calcula WF-03) |
| Respuesta al correo | revisión manual | Si expresa intención → WF-04 |
| Apertura | 0 | No puntúa (poco fiable) |

---

## 2. Secuencia WF-02 — núcleo

Variables: `{{nombre}}`, `{{empresa}}`, `{{recurso}}`, `{{segmento_bloque}}`, `{{url_preferencias}}`.

### Correo 0 · día 0 · transaccional
- **Asunto:** Su {{recurso}} está listo
- **Preheader:** Descárguelo aquí y guárdelo para su equipo.
- **Cuerpo:**
  > Hola, {{nombre}}:
  >
  > Gracias por descargar el {{recurso}}. Aquí lo tiene de nuevo por si lo necesita en otro equipo.
  >
  > Un consejo para sacarle provecho: compártalo con quien recibe el cacao y con quien prepara los embarques. La trazabilidad casi siempre se rompe entre esas dos áreas.
  >
  > Si quiere comentar lo que encuentre, puede responder a este correo.
- **CTA:** Descargar el {{recurso}} → enlace al PDF
- **Objetivo:** entrega · **Señal:** `CONTENT_DOWNLOADED` (ya registrado por el formulario)

### Correo 1 · día 3
- **Asunto:** La pregunta que su comprador va a hacer
- **Preheader:** ¿Cuánto tarda su equipo en llevar un embarque hasta sus parcelas?
- **Cuerpo:**
  > Hola, {{nombre}}:
  >
  > Tarde o temprano, un comprador elegirá uno de sus embarques y preguntará: ¿de qué parcelas viene este cacao?
  >
  > Una buena prueba interna es medir cuánto tarda su equipo en responder con datos y documentos. Si toma menos de un día, va bien encaminado. Si toma una semana o depende de una persona, ahí está la primera tarea.
  >
  > En la guía práctica explicamos cómo vincular entregas, lotes y embarques para que esa respuesta sea rutinaria.
- **CTA:** Leer la guía práctica de trazabilidad → `/recursos/guia-trazabilidad`
- **Objetivo:** educar (TOFU) · **Señal:** clic, descarga

### Correo 2 · día 6 · módulo por segmento
- **Asunto:** (según segmento, §4)
- **Cuerpo:**
  > Hola, {{nombre}}:
  >
  > {{segmento_bloque}}
  >
  > Si quiere ver cómo se aplica a una operación como la de {{empresa}}, aquí lo explicamos paso a paso.
- **CTA:** Ver la solución para su tipo de organización → `/soluciones/{segmento}`
- **Objetivo:** relevancia · **Señal:** visita a landing de solución

### Correo 3 · día 9
- **Asunto:** Punto o polígono: cómo registrar bien una parcela
- **Preheader:** Los tres errores de geolocalización más frecuentes.
- **Cuerpo:**
  > Hola, {{nombre}}:
  >
  > La geolocalización es el dato que más piden los compradores y el que más errores tiene. Los tres que más vemos:
  >
  > 1. **Pocos decimales.** Con 2 o 3 decimales, el punto puede estar a cientos de metros de la parcela. Use al menos 6.
  > 2. **El mismo punto para muchas parcelas.** Suele ser la ubicación del centro de acopio, no de la finca.
  > 3. **Parcelas grandes con un solo punto.** Las parcelas de más de 4 hectáreas necesitan su polígono.
  >
  > Bien levantada una vez, la ubicación sirve para todas las temporadas.
- **CTA:** Ver buenas prácticas de geolocalización → `/recursos/guia-trazabilidad`
- **Objetivo:** educar · **Señal:** clic

### Correo 4 · día 12
- **Asunto:** Lotes que no pierden su origen
- **Preheader:** Un ejemplo de 1 400 kg en baba hasta el embarque.
- **Cuerpo:**
  > Hola, {{nombre}}:
  >
  > El origen se pierde en la planta cuando el cacao se agrupa y transforma sin registrar qué entró, qué salió y qué se perdió.
  >
  > La regla práctica: cada lote declara sus entregas con sus kilos, y cada etapa registra cantidad antes, cantidad después y pérdida. Con eso, cualquiera puede explicar cada kilo de un embarque.
  >
  > ¿Quiere saber cómo está su operación en este punto? El diagnóstico gratuito lo muestra en 6 minutos.
- **CTA:** Evaluar mi trazabilidad → `/diagnostico`
- **Objetivo:** pasar a MOFU · **Señal:** diagnóstico iniciado/completado

### Correo 5 · día 15
- **Asunto:** EUDR: lo que sí le toca hacer desde Ecuador
- **Preheader:** Fechas vigentes, quién declara y qué pedirá su comprador.
- **Cuerpo:**
  > Hola, {{nombre}}:
  >
  > Sobre el Reglamento europeo de productos libres de deforestación (EUDR) circula mucha información. Lo esencial para un exportador ecuatoriano:
  >
  > - **Fechas vigentes:** 30 de diciembre de 2026 para empresas grandes y medianas; 30 de junio de 2027 para micro y pequeñas.
  > - **Quién declara:** normalmente su comprador en la Unión Europea.
  > - **Qué le pedirá a usted:** geolocalización de las parcelas, evidencia de que no hubo deforestación después de 2020 y de que la producción fue legal, y la relación entre esas parcelas y lo que exporta.
  >
  > El checklist le ayuda a revisar punto por punto qué tiene listo.
- **CTA:** Revisar el checklist de preparación EUDR → `/recursos/checklist-eudr` (si ya lo descargó: → `/diagnostico`)
- **Objetivo:** urgencia informada, sin alarmismo · **Señal:** descarga o diagnóstico
- **Control:** revisar fechas antes de cada envío (MKT-03 §5)

### Correo 6 · día 18 · módulo por segmento
- **Asunto:** (según segmento, §4)
- **Cuerpo:**
  > Hola, {{nombre}}:
  >
  > {{segmento_bloque}}
  >
  > En una demostración de 30 minutos lo recorremos con datos de ejemplo o con un caso de su operación.
- **CTA:** Solicitar una demostración → `/demo`
- **Objetivo:** BOFU suave · **Señal:** `DEMO_REQUESTED` (interrumpe WF-02)

### Correo 7 · día 21
- **Asunto:** Qué documento va con cada dato
- **Preheader:** La evidencia sirve cuando está vinculada.
- **Cuerpo:**
  > Hola, {{nombre}}:
  >
  > Muchas organizaciones tienen los documentos, pero sueltos: carpetas, correos, fotos. Cuando un comprador pregunta por un lote, nadie sabe cuál corresponde.
  >
  > Una forma simple de ordenarlo es vincular cada documento al evento que respalda:
  >
  > - **Parcela:** coordenadas, tenencia y análisis de cobertura con su fecha.
  > - **Entrega:** comprobante de recepción y pesaje.
  > - **Etapa de proceso:** registro de planta.
  > - **Riesgo:** criterios, resultado, mitigación y verificación.
  > - **Embarque:** factura y documentos de exportación.
- **CTA:** Ver en qué nivel está su evidencia → `/diagnostico`
- **Objetivo:** MOFU · **Señal:** diagnóstico

### Correo 8 · día 24
- **Asunto:** 6 minutos para saber dónde está su trazabilidad
- **Preheader:** 20 preguntas, resultado inmediato por bloque.
- **Cuerpo:**
  > Hola, {{nombre}}:
  >
  > Preparamos un diagnóstico de 20 preguntas sobre su cadena, la geolocalización, la evidencia y sus herramientas.
  >
  > Al terminar verá en qué nivel está cada bloque y por dónde conviene empezar. Es gratuito y no certifica nada: es una lectura para ordenar prioridades.
- **CTA:** Empezar el diagnóstico → `/diagnostico`
- **Objetivo:** WF-03 · **Señal:** `DIAGNOSIS_COMPLETED`

### Correo 9 · día 27
- **Asunto:** ¿Lo revisamos juntos, {{nombre}}?
- **Preheader:** Una conversación de 30 minutos sobre su operación.
- **Cuerpo:**
  > Hola, {{nombre}}:
  >
  > Durante este mes le compartimos lo que más vemos en organizaciones de cacao: lotes que pierden su origen, parcelas mal geolocalizadas y evidencia difícil de encontrar.
  >
  > Si quiere, revisamos su caso: seguimos uno de sus lotes hasta la parcela y le mostramos qué información ya tiene y cuál falta.
  >
  > Si prefiere recibir solo recursos nuevos, puede elegirlo en sus preferencias.
- **CTA principal:** Solicitar una demostración → `/demo` · **CTA secundario:** Elegir qué recibo → `{{url_preferencias}}`
- **Objetivo:** cierre de secuencia · **Señal:** demo o preferencia

---

## 3. Pie común de todos los correos

> Recibe este correo porque aceptó recibir recursos de AGRODEVEC al completar un formulario en agtech.ec.
> [Elegir qué recibo]({{url_preferencias}}) · [Darme de baja]({{url_preferencias}}&accion=baja)
> [Razón social] · Av. de los Shyris N35-174 y Suecia, Quito, Ecuador · Tel. +593 2 515 5524 · [Política de privacidad](https://agtech.ec/privacidad)

`{{url_preferencias}}` = `https://agtech.ec/preferencias?email={{email}}`. La baja registra `MARKETING_UNSUBSCRIBED` + `MARKETING_SUPPRESSED`.

---

## 4. Módulos por segmento (correos 2 y 6)

### Exportador
- **Correo 2 · Asunto:** Cuando el comprador pide el origen de un lote
  > Para un exportador, la pregunta clave llega por lote: qué entregas lo forman y de qué parcelas vienen. Cuando esa información vive en hojas distintas, cada solicitud se convierte en días de búsqueda. La salida es vincular desde la recepción: cada entrega con su productor y parcela, cada lote con sus entregas.
- **Correo 6 · Asunto:** Del embarque a la parcela, en un expediente
  > Con Terra Link, cada embarque conduce a sus lotes, entregas, productores y parcelas, con las etapas de procesamiento y sus pérdidas. El expediente de debida diligencia se exporta en PDF, JSON y GeoJSON para entregarlo a su comprador.

### Procesador
- **Correo 2 · Asunto:** Lo que se pierde entre la recepción y el producto
  > En planta, el riesgo no es solo perder kilos: es perder la relación entre lo que sale y lo que entró. Cada fermentación, secado o mezcla que no registra cantidad antes, después y pérdida rompe la cadena hacia los proveedores.
- **Correo 6 · Asunto:** Proveedores, lotes y riesgo en el mismo lugar
  > Con Terra Link, cada etapa interna queda registrada con sus cantidades y pérdidas, y cada lote conserva sus proveedores de origen. La evaluación de riesgo muestra sus factores y permite registrar mitigaciones y verificaciones.

### Acopiador
- **Correo 2 · Asunto:** El origen se decide en la recepción
  > En el acopio se juntan entregas de muchos productores. Si en ese momento no se registra de qué parcela viene cada entrega, después no hay forma de reconstruirlo. Una recepción ordenada es la base de toda la cadena.
- **Correo 6 · Asunto:** Consolidar sin perder el origen
  > Con Terra Link, cada entrega queda asociada a su productor, su parcela, sus kilos y su fecha, y los lotes de acopio conservan ese vínculo. Así puede responder al exportador sin depender de la memoria del equipo.

### Cooperativa o asociación
- **Correo 2 · Asunto:** Sus socios, sus fincas, un solo registro
  > En una cooperativa, la información de los socios suele estar repartida entre cuadernos, hojas y mensajes. Ordenarla en un solo registro, con un código por productor y por parcela, es el primer paso para responder a cualquier comprador.
- **Correo 6 · Asunto:** Parcelas georreferenciadas desde el primer registro
  > Con Terra Link, cada productor tiene sus parcelas con superficie y geometría: punto para las menores de 4 hectáreas y polígono desde 4. El sistema valida la regla para evitar errores desde el inicio.

### Comprador o importador europeo
- **Correo 2 · Asunto:** Proveedores distintos, formatos distintos
  > Cada proveedor envía la información de origen a su manera: tablas, imágenes, documentos sueltos. Revisarla para su debida diligencia toma más tiempo del necesario y deja dudas sobre qué documento respalda qué lote.
- **Correo 6 · Asunto:** Un expediente estructurado por lote
  > Los proveedores que usan Terra Link pueden enviarle un expediente por lote con productores, parcelas en GeoJSON para su herramienta de mapas, evaluación de riesgo y evidencia vinculada. Podemos presentarles la plataforma a sus proveedores.

### Enterprise
- **Correo 2 · Asunto:** La trazabilidad fuera de sus sistemas
  > En organizaciones con varios proveedores y países, la información de origen suele quedar fuera del ERP y de las herramientas de compras y sostenibilidad. Integrarla exige un modelo de datos claro y trazas auditables.
- **Correo 6 · Asunto:** API, auditoría y datos aislados por organización
  > Terra Link ofrece una API REST documentada en OpenAPI, datos aislados por organización y un registro de auditoría de solo anexado. En una sesión técnica revisamos su arquitectura y definimos el primer caso de integración.

**Asignación de segmento:** por `companyType` del formulario (exportador, procesador, acopiador, cooperativa, importador/fabricante → comprador). Enterprise se asigna manualmente desde la cuenta. Productor y Otro reciben el módulo de cooperativa y de exportador, respectivamente.

---

## 5. Re-engagement WF-06

**Entrada:** 30 días sin engagement significativo (clic, descarga, contenido, diagnóstico, producto, respuesta, demo o contacto). No entra con intención crítica, oportunidad activa, SQL activo, ABM Tier 1 con estrategia pendiente o `MARKETING_SUPPRESSED`.
**Duración:** 15 días, 3 correos. **UTM:** `utm_campaign=in_reengagement_2026q4&utm_content=email_rXX`.

### R1 · día 0 · valor
- **Asunto:** Un recurso que quizá no vio
- **Cuerpo:**
  > Hola, {{nombre}}:
  >
  > Hace un tiempo descargó material sobre trazabilidad. Le dejamos el que más usan los equipos de cacao: la guía práctica para que un embarque pueda reconstruirse hasta sus parcelas. Si ya la tiene, el checklist EUDR es el siguiente paso.
- **CTA:** Ver la guía → `/recursos/guia-trazabilidad`

### R2 · día 7 · relevancia
- **Asunto:** ¿Sigue siendo una prioridad para {{empresa}}?
- **Cuerpo:**
  > Hola, {{nombre}}:
  >
  > El EUDR ya se aplica a empresas grandes y medianas desde el 30 de diciembre de 2026, y a micro y pequeñas desde el 30 de junio de 2027. Si la trazabilidad sigue en su lista, el diagnóstico de 6 minutos le dice por dónde empezar.
- **CTA:** Evaluar mi trazabilidad → `/diagnostico`

### R3 · día 15 · confirmación
- **Asunto:** ¿Seguimos escribiéndole?
- **Cuerpo:**
  > Hola, {{nombre}}:
  >
  > No queremos llenar su bandeja. Díganos qué prefiere:
- **CTAs:** Sí, seguir recibiendo → `{{url_preferencias}}` (opción “todo”) · Solo recursos nuevos → `{{url_preferencias}}` · Darme de baja → `{{url_preferencias}}&accion=baja`
- **Salida:** engagement → WF-02 · diagnóstico → WF-03 · intención → WF-04 · cuenta estratégica → WF-05 · sin respuesta → `INACTIVE` (se conserva en el CRM, sin automatizaciones frecuentes)

---

## 6. Control de calidad antes de activar

- [ ] Fechas del EUDR verificadas en la semana del envío.
- [ ] Ningún término de la lista negra (H01-COPY §1).
- [ ] Todas las URL con UTM y probadas.
- [ ] Enlace de baja y de preferencias funcionando con el correo de prueba.
- [ ] Remitente con nombre real y respuesta habilitada.
- [ ] Datos de la empresa en el pie completados.
- [ ] Envío de prueba revisado en móvil y en Gmail/Outlook.
