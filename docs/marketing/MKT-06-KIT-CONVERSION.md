% Kit de conversión (WF-04)
%% Paquete 5 de MKT-01 · correos de demo, handoff, descubrimiento, guion de demo, objeciones, playbook de WhatsApp y fichas por segmento · v1.0 · 2026-10-04

## Para qué sirve este kit

WF-04 empieza cuando un contacto pide una demostración (`DEMO_REQUESTED`) o muestra intención comercial clara. Desde ese momento se pausa el nurturing y el contacto pasa a una persona del equipo comercial. Este kit reúne todo lo que esa persona necesita para llevarlo de la solicitud a una oportunidad o un piloto.

| Pieza | Para quién | Sección |
|---|---|---|
| Flujo, estados y tiempos de respuesta | Comercial y Marketing | 1 |
| 5 correos de demo + mensajes de WhatsApp | Comercial (copiar y pegar) | 2 |
| Plantilla de handoff Marketing → Ventas | Marketing y Comercial | 3 |
| Guía de descubrimiento (primera llamada) | Comercial | 4 |
| Guion de demostración por segmento | Comercial y Producto | 5 |
| Manejo de objeciones | Comercial | 6 |
| Playbook de WhatsApp | Quien atienda el número +593 98 778 1303 | 7 |
| Fichas comerciales por segmento | Para enviar después de la demo | 8 |
| Pendientes (precios, piloto, deck) | Dirección | 9 |

**Reglas de lenguaje (valen para todo el kit):** Terra Link organiza la información para la debida diligencia; no certifica, no garantiza cumplimiento del EUDR y no sustituye la evaluación del operador. Solo se mencionan capacidades disponibles hoy. Lo que está en desarrollo se dice así: “en desarrollo”, sin fechas comprometidas.

# 1. Flujo WF-04, estados y tiempos

## 1.1 Pasos

1. **Solicitud recibida** (`DEMO_REQUESTED`): el formulario crea o actualiza el contacto, pausa WF-02/WF-06 y envía el correo D1 automáticamente.
2. **Handoff** (sección 3): el sistema genera la ficha del lead y notifica al responsable asignado.
3. **Primer contacto en 4 horas hábiles o menos**: llamada o WhatsApp (si el contacto escribió por WhatsApp desde la confirmación). Objetivo: confirmar interés y agendar.
4. **Demostración agendada** (`DEMO_SCHEDULED`): correo D2 con la invitación de calendario. Recordatorio D3 24 horas antes.
5. **Demostración realizada** (`DEMO_COMPLETED`) o **no asistió** (`DEMO_NO_SHOW` → correo D4).
6. **Después de la demo**: correo D5 en 24 horas con resumen, ficha del segmento y próximo paso.
7. **Oportunidad** (`OPPORTUNITY_CREATED`) solo si hay necesidad, encaje y un siguiente paso acordado con fecha (piloto, propuesta, sesión técnica).

## 1.2 Estados que no se mezclan

| Estado | Significa | No significa |
|---|---|---|
| Demo solicitada | Pidió una demo en el formulario o por WhatsApp | Que quiera comprar |
| Demo agendada | Hay fecha y hora aceptadas | Que vaya a asistir |
| Demo realizada | Se hizo la sesión | Que haya oportunidad |
| Oportunidad | Necesidad + encaje + siguiente paso con fecha | Que esté ganada |

## 1.3 Tiempos de respuesta (SLA)

| Momento | Plazo | Si se incumple |
|---|---|---|
| Correo D1 (confirmación) | Inmediato, automático | Revisar la integración del formulario |
| Primer contacto humano | 4 horas hábiles o menos | Alerta al responsable comercial; reasignar si pasan 8 horas |
| Intentos de contacto sin respuesta | 3 intentos en 5 días hábiles (día 0, 2, 5), alternando llamada, correo y WhatsApp si hay consentimiento | Correo de cierre amable y vuelta a nurturing |
| Correo post-demo D5 | 24 horas o menos | — |
| Seguimiento de propuesta o piloto | Cada 5 días hábiles mientras esté abierta | — |

Horario hábil de referencia: lunes a viernes, 08:30–17:30, hora de Ecuador (GMT-5). Para compradores europeos, proponer horarios de mañana en Ecuador (tarde en Europa).

# 2. Correos y mensajes de WF-04

Variables: `{{nombre}}`, `{{empresa}}`, `{{fecha_demo}}`, `{{hora_demo}}`, `{{enlace_reunion}}`, `{{responsable}}`, `{{segmento}}`. Todos llevan el pie legal común (ver documento de correos MKT-04). Remitente: el responsable asignado, con respuesta directa.

## D1 · Confirmación de solicitud · automático, inmediato

| Campo | Texto |
|---|---|
| Asunto | Recibimos su solicitud de demostración |
| Preheader | Le contactaremos en menos de 4 horas hábiles. |
| Botón | Continuar por WhatsApp (opcional) → enlace wa.me con el mensaje prellenado |

> Hola, {{nombre}}:
>
> Gracias por su interés en Terra Link. Recibimos su solicitud de demostración para {{empresa}}.
>
> En menos de 4 horas hábiles una persona de nuestro equipo le contactará para acordar día y hora. La demostración dura unos 30 minutos y la adaptamos a su tipo de operación.
>
> Para aprovecharla mejor, piense en un lote o embarque reciente que le gustaría poder rastrear hasta sus parcelas. Lo usaremos como ejemplo.
>
> Si prefiere adelantar la conversación, puede escribirnos por WhatsApp al +593 98 778 1303 o llamar a nuestra oficina en Quito al +593 2 515 5524.

## D2 · Demo agendada · manual, al confirmar la fecha

| Campo | Texto |
|---|---|
| Asunto | Demostración de Terra Link · {{fecha_demo}}, {{hora_demo}} |
| Preheader | Enlace de la reunión y qué vamos a revisar. |
| Adjunto | Invitación de calendario (.ics) con el enlace de la reunión |

> Hola, {{nombre}}:
>
> Queda confirmada la demostración de Terra Link para {{empresa}}:
>
> **Fecha:** {{fecha_demo}} · **Hora:** {{hora_demo}} (hora de Ecuador) · **Enlace:** {{enlace_reunion}}
>
> En 30 minutos vamos a:
>
> 1. Conocer brevemente cómo trabaja hoy su operación.
> 2. Recorrer la plataforma con un caso como el suyo.
> 3. Revisar qué incluye hoy y qué no, y acordar si tiene sentido un siguiente paso.
>
> Si quiere invitar a alguien de operaciones, calidad o exportación, es bienvenido: suelen ser quienes más preguntas tienen.
>
> Si necesita cambiar la hora, responda a este correo.
>
> {{responsable}}
>
> AG TECH EC · Av. de los Shyris N35-174 y Suecia, Quito · Tel. +593 2 515 5524

## D3 · Recordatorio · automático, 24 horas antes

| Campo | Texto |
|---|---|
| Asunto | Mañana: demostración de Terra Link a las {{hora_demo}} |
| Preheader | El enlace de la reunión, por si lo necesita a mano. |

> Hola, {{nombre}}:
>
> Le recuerdo nuestra demostración de mañana, {{fecha_demo}}, a las {{hora_demo}} (hora de Ecuador).
>
> Enlace: {{enlace_reunion}}
>
> Si no puede asistir, responda a este correo y buscamos otra hora.

Versión WhatsApp (solo si el contacto escribió por WhatsApp), 1 hora antes:

> Hola, {{nombre}}. Le recuerdo la demostración de Terra Link de hoy a las {{hora_demo}}. Enlace: {{enlace_reunion}}. Si necesita moverla, me avisa por aquí.

## D4 · No asistió · manual, el mismo día

| Campo | Texto |
|---|---|
| Asunto | ¿Buscamos otra hora, {{nombre}}? |
| Preheader | Lo entendemos: estas semanas son intensas. |
| Botón | Elegir otra hora → enlace del calendario de reservas |

> Hola, {{nombre}}:
>
> Hoy no pudimos conectarnos para la demostración. Lo entendemos: en temporada de cosecha y embarques el tiempo escasea.
>
> Si sigue interesado, elija otra hora en este enlace o responda con dos opciones que le convengan.
>
> Si ahora no es buen momento, no se preocupe: le seguiremos enviando recursos útiles y puede retomar cuando quiera.

Regla: un solo correo de reprogramación más un intento de llamada a los 3 días. Si no responde, el contacto vuelve a nurturing con la marca `DEMO_NO_SHOW`.

## D5 · Después de la demo · manual, 24 horas o menos

| Campo | Texto |
|---|---|
| Asunto | Resumen de la demostración y próximo paso |
| Preheader | Lo que vimos, lo que falta y cómo seguimos. |
| Adjunto | Ficha comercial del segmento (sección 8) en PDF |

> Hola, {{nombre}}:
>
> Gracias por su tiempo de ayer. Le dejo un resumen:
>
> **Lo que nos contó:** [2–3 líneas: cómo trabajan hoy, qué les piden sus compradores, qué les preocupa].
>
> **Lo que vimos:** [capacidades mostradas, en lenguaje del cliente].
>
> **Lo que hoy no cubre Terra Link y conviene saber:** [sea explícito; hoy: el envío directo a EUDR-IS/TRACES y el SSO llegan próximamente; los conectores ERP se hacen por proyecto].
>
> **Próximo paso acordado:** [piloto / propuesta / sesión técnica / reunión con otra persona], el [fecha].
>
> Adjunto la ficha de la solución para que la comparta con su equipo. Cualquier duda, responda a este correo o escríbame por WhatsApp.
>
> {{responsable}}
>
> AG TECH EC · Av. de los Shyris N35-174 y Suecia, Quito · Tel. +593 2 515 5524

## Correo de cierre por falta de respuesta (tras 3 intentos)

| Campo | Texto |
|---|---|
| Asunto | Cierro su solicitud por ahora |
| Preheader | Puede retomarla cuando quiera. |

> Hola, {{nombre}}:
>
> Intenté contactarle algunas veces para la demostración que solicitó, sin éxito. Entiendo que puede no ser el momento.
>
> Dejo su solicitud en pausa. Cuando quiera retomarla, basta con responder a este correo o escribirnos por WhatsApp al +593 98 778 1303.

# 3. Plantilla de handoff Marketing → Ventas

Se genera al entrar en WF-04 y se adjunta a la notificación del responsable. Todos los campos salen del CRM; los marcados con * los completa el comercial después de la primera llamada.

| Grupo | Campo | Origen |
|---|---|---|
| Contacto | Nombre, apellido, cargo, correo, teléfono o WhatsApp | Formulario |
| Contacto | Consentimiento de marketing (sí/no) y fecha | Formulario |
| Cuenta | Empresa, tipo de empresa, segmento de contenido | Formulario + regla de segmento |
| Cuenta | Mercado o destino principal | Formulario |
| Cuenta | Account Score y ABM Tier (si aplica) | CRM |
| Situación | Estado de trazabilidad declarado | Formulario |
| Situación | Resultado del diagnóstico por bloque y nivel (si lo hizo) | WF-03 |
| Situación | Brechas principales (2) del diagnóstico | WF-03 |
| Intención | Disparador: demo, diagnóstico con intención de piloto, WhatsApp, respuesta a correo | Evento |
| Intención | Lead Score (Fit / Engagement / Señales) y si es MQL | CRM |
| Historia | Recursos descargados, correos con clic, páginas de solución visitadas | Eventos |
| Atribución | Primera y última fuente (utm_source, medium, campaign, content) y CTA de origen (ref) | Atribución |
| Asignación | Responsable, fecha y hora de asignación, vencimiento del SLA | WF-04 |
| * Descubrimiento | Volumen anual aproximado, número de productores o proveedores, compradores principales | Comercial |
| * Descubrimiento | Quién decide, quién usa, quién paga | Comercial |
| * Descubrimiento | Plazo o evento que motiva la búsqueda | Comercial |
| * Resultado | Próximo paso acordado y fecha | Comercial |

**Mensaje de notificación al responsable (correo o chat interno):**

> Nuevo lead WF-04 · {{empresa}} ({{tipo_empresa}}, {{mercado}})
>
> {{nombre}} {{apellido}} · {{cargo}} · disparador: {{disparador}} · Lead Score {{lead_score}}
>
> Trazabilidad declarada: {{estado_trazabilidad}} · Diagnóstico: {{resumen_diagnostico}}
>
> Origen: {{utm_source}} / {{utm_campaign}} · ref {{cta_id}}
>
> Primer contacto antes de: {{vencimiento_sla}}

# 4. Guía de descubrimiento (primera llamada, 15–20 minutos)

**Objetivo:** entender la operación, confirmar encaje y agendar la demo con el caso adecuado. No es una demo: se escucha más de lo que se habla.

## 4.1 Apertura (2 minutos)

> Gracias por su tiempo, {{nombre}}. Vi que pidió una demostración desde [página o recurso]. Antes de mostrarle la plataforma me gustaría entender cómo trabajan hoy, para enseñarle lo que le sirve y no perder su tiempo. ¿Le parece bien unos 15 minutos?

## 4.2 Preguntas por tema

**Operación**

1. ¿Qué hace su organización en la cadena: compra a productores, acopia, procesa, exporta, importa?
2. ¿Qué volumen manejan al año, aproximadamente? ¿Con cuántos productores o proveedores trabajan?
3. ¿Cuántos centros de acopio o plantas tienen?

**Trazabilidad actual**

4. Si hoy un comprador elige uno de sus embarques, ¿cuánto tardan en decirle de qué parcelas viene?
5. ¿Dónde están hoy los datos de productores, parcelas y entregas? (cuadernos, Excel, un sistema)
6. ¿Sus parcelas tienen coordenadas? ¿Las de más de 4 hectáreas tienen polígono?
7. ¿Cómo registran lo que pasa en planta: fermentación, secado, mezclas, pérdidas?

**Mercado y presión externa**

8. ¿A qué mercados venden? ¿Qué parte va a la Unión Europea?
9. ¿Sus compradores ya les están pidiendo información para el EUDR u otra debida diligencia? ¿Qué piden exactamente?
10. ¿Hay alguna fecha o evento que les obligue a tener esto listo? (contrato, auditoría, temporada, fecha de aplicación)

**Decisión**

11. Además de usted, ¿quién participaría en decidir algo así? ¿Quién lo usaría a diario?
12. ¿Han probado otras herramientas o consultorías? ¿Qué funcionó y qué no?
13. ¿Cómo se vería un buen resultado dentro de seis meses?

## 4.3 Señales para clasificar

| Señal | Clasifica como |
|---|---|
| Compradores UE ya piden información + fecha concreta + quien decide en la llamada | Alta prioridad: demo en 5 días hábiles y posible piloto |
| Interés real sin fecha ni presión externa | Demo normal; seguimiento en nurturing si no avanza |
| No compra cacao a terceros ni exporta, o fuera de Ecuador sin relación con proveedores ecuatorianos | Fuera de ICP: agradecer, ofrecer recursos, no agendar |
| Busca un “certificado EUDR” | Aclarar que Terra Link no certifica; continuar solo si entiende el alcance |

## 4.4 Cierre de la llamada

> Con lo que me cuenta, en la demostración le mostraría [caso del segmento]. ¿Le viene bien el [día] a las [hora]? Si puede sumar a [persona de operaciones/calidad], mejor.

# 5. Guion de demostración por segmento

## 5.1 Estructura común (30 minutos)

| Minuto | Bloque | Qué hacer |
|---|---|---|
| 0–3 | Apertura | Agradecer, confirmar tiempo, repetir en una frase lo que entendimos en el descubrimiento |
| 3–6 | Su situación | Validar 2–3 dolores: “¿Sigue siendo así?” |
| 6–21 | Recorrido | La secuencia del segmento (5.2–5.5), siempre con un caso concreto |
| 21–25 | Alcance | Qué incluye hoy y qué no. Decirlo antes de que pregunten |
| 25–30 | Próximo paso | Proponer uno solo, con fecha: piloto, propuesta, sesión técnica o reunión con quien decide |

**Antes de la demo:** cuenta de demostración con datos de ejemplo identificados como tales; caso preparado según el segmento; diagnóstico del contacto revisado (si lo hizo); expediente de ejemplo exportado en PDF, JSON y GeoJSON por si falla la conexión.

**Frases que no se usan:** “certificamos”, “garantizamos el cumplimiento”, “100 % libre de deforestación”, “aprobado por la UE”, “ya está integrado con su ERP”. **Frases que sí:** “organiza la información para su debida diligencia”, “la evaluación y la declaración las hace el operador”, “esto está en desarrollo”.

## 5.2 Exportadores y procesadores

**Mensaje central:** cada embarque se puede reconstruir hasta sus parcelas, con las etapas de planta y sus pérdidas, y salir en un expediente.

1. **Partimos de un embarque** y bajamos al lote que lo compone. *“Esta es la pregunta que le hará su comprador.”*
2. **Entregas, productores y parcelas del lote.** Mostrar que un lote recibe varias entregas y cada una conserva productor, parcela, fecha y kilos.
3. **Etapas de procesamiento y balance.** Recepción, pesaje, fermentación, secado, almacenamiento y empaque, con cantidad antes, después y pérdida. Mostrar que el sistema rechaza pérdidas mayores al saldo.
4. **Riesgo y evidencia.** Abrir la evaluación de riesgo, sus factores, una mitigación y una verificación registradas.
5. **Expediente.** Avanzar el caso de borrador a listo y exportarlo en PDF, JSON y GeoJSON. Señalar qué información falta en el ejemplo.

**Preguntas para cerrar:** ¿Cuál de estos pasos le cuesta más hoy? ¿Con qué lote real le gustaría probarlo?

## 5.3 Acopiadores, cooperativas y asociaciones

**Mensaje central:** el origen se decide en la recepción; si cada entrega queda ligada a su productor y parcela, después todo se puede reconstruir.

1. **Registrar un productor y sus parcelas**, con código único dentro de la organización.
2. **Validación de geometría:** parcela de menos de 4 ha como punto; desde 4 ha, polígono. Mostrar el error que da el sistema si no se cumple.
3. **Recibir entregas** y vincularlas a la parcela, con kilos y fecha.
4. **Conformar un lote de acopio** y ver de dónde viene cada kilo.
5. **Exportar** lo que pediría su exportador.

**Decir antes de que pregunten:** la app de campo funciona sin señal y sincroniza sin duplicados; las parcelas se ven en el mapa con su validación; la exactitud de las coordenadas depende de cómo se levanten en campo (la plataforma guarda la precisión real del GPS).

## 5.4 Compradores internacionales

**Mensaje central:** pedir a sus proveedores un expediente estructurado por lote, en formatos abiertos que se revisan en sus propias herramientas.

1. **Abrir un expediente de ejemplo** y su estructura: lote, entregas, productores, parcelas, estado del caso.
2. **Cargar las parcelas (GeoJSON)** en una herramienta de mapas (QGIS o similar).
3. **Factores de riesgo y evidencia** vinculada a cada evento.
4. **Cómo pedir este formato** a sus proveedores y cómo podemos presentarles la plataforma.

**Decir antes de que pregunten:** el comprador entra a su propio portal y ve los lotes y embarques que el proveedor le concede, con vencimiento y revocables, más el pasaporte QR; no sustituye su propia debida diligencia.

## 5.5 Enterprise (sesión técnica, 45–60 minutos)

**Participantes ideales:** tecnología/arquitectura, sostenibilidad o compras, y un responsable de proyecto.

1. **Modelo de datos** y eventos de la cadena (CTE/KDE).
2. **API REST v1** documentada en OpenAPI y autenticación por token.
3. **Aislamiento por organización** y registro de auditoría de solo anexado, con exportación CSV.
4. **Definir juntos** el primer caso de integración y su orden.

**Decir antes de que pregunten:** no hay SSO todavía; no hay conectores preconstruidos con ERP (se diseñan por proyecto); no hay vista consolidada de varios proveedores en una cuenta todavía. Confirmar con Producto la exportación CSV de auditoría y la autenticación por token antes de la primera sesión técnica (pendiente de L02).

# 6. Manejo de objeciones

Método: **escuchar → reconocer → preguntar → responder con un hecho → proponer un paso pequeño.** No discutir; no prometer funciones que no existen.

| Objeción | Pregunta para entender | Respuesta | Paso siguiente |
|---|---|---|---|
| “Ya lo tenemos en Excel.” | ¿Cuánto tardan hoy en llevar un embarque hasta sus parcelas? | Excel sirve para registrar, pero no mantiene el vínculo entre entregas, lotes y etapas cuando el cacao se mezcla. Terra Link guarda ese vínculo en cada operación. | Probar con un lote real en la demo o en el piloto |
| “Nuestro comprador todavía no nos pide nada.” | ¿Qué parte de su volumen va a la UE? | Las fechas vigentes son 30-12-2026 (grandes y medianas) y 30-06-2027 (micro y pequeñas). Los compradores empiezan a pedir la información antes, porque ellos declaran. Ordenar la geolocalización lleva tiempo. | Diagnóstico gratuito para saber por dónde empezar |
| “¿Ustedes certifican el EUDR?” | ¿Qué le ha pedido exactamente su comprador? | No. Nadie privado “certifica” el EUDR: el operador presenta la declaración de debida diligencia. Terra Link organiza y exporta la información que esa declaración necesita. | Mostrar el expediente de ejemplo |
| “Es muy caro / no tenemos presupuesto.” | ¿Cuánto le cuesta hoy responder a una solicitud de origen (personas, días, ventas en riesgo)? | [Pendiente: modelo de precios y piloto, sección 9]. Mientras tanto: ofrecer un piloto acotado a una parte de la operación para medir el valor antes de decidir. | Definir alcance de piloto |
| “No tenemos tiempo para implementar ahora.” | ¿Cuándo es su temporada alta? ¿Quién podría encargarse? | Se puede empezar por lo mínimo: productores y parcelas de un centro de acopio. Lo que se registra una vez sirve para todas las temporadas. | Piloto fuera de temporada alta |
| “Los productores no tienen coordenadas.” | ¿Cuántas parcelas, aproximadamente? ¿Tienen técnicos de campo? | Es lo más frecuente. Se registra a medida que se levanta; el sistema valida punto o polígono según la superficie. La guía práctica explica cómo levantarlas bien. | Enviar la guía práctica |
| “Necesitamos trabajar sin internet en el campo.” | ¿En qué etapa no hay conexión? | La app de campo trabaja sin señal: guarda en el teléfono, sobrevive a un reinicio y sincroniza sin duplicar pesos ni stock. | Mostrarlo en la demo; seguimiento cuando esté disponible |
| “Ya usamos otra plataforma.” | ¿Qué les funciona y qué les falta? | Escuchar. No criticar a otros proveedores. Destacar solo lo comprobable: balance por etapa con pérdidas, expediente en PDF/JSON/GeoJSON, riesgo explicable. | Comparar con un caso real |
| “Nuestros datos son confidenciales.” | ¿Qué les preocupa: acceso, ubicación, uso? | Los datos están aislados por organización y cada evento queda en un registro de auditoría. El tratamiento sigue la LOPDP de Ecuador. [Completar con la ubicación del alojamiento y el contrato de tratamiento.] | Enviar política de privacidad y condiciones |
| “¿Se integra con nuestro ERP?” | ¿Qué sistema usan y qué dato necesitan mover? | Hay API REST documentada; no hay conectores preconstruidos. La integración se diseña con su equipo. | Sesión técnica (5.5) |
| “Mándenme información y lo vemos.” | ¿Qué tendría que ver para decidir si vale la pena una demo? | Enviar la ficha del segmento y proponer una fecha concreta para comentarla. | Ficha + llamada de 15 minutos con fecha |

# 7. Playbook de WhatsApp (+593 98 778 1303)

## 7.1 Reglas

- WhatsApp se usa **después** del formulario: el contacto llega desde la pantalla de confirmación con un mensaje prellenado que incluye su nombre, empresa y la referencia del botón `(ref: ...)`.
- Si alguien escribe sin haber llenado el formulario (por ejemplo, desde una tarjeta), se atiende igual y se le pide completar el formulario o se registra manualmente en el CRM con origen “WhatsApp directo”.
- **Tiempo de respuesta:** 30 minutos en horario hábil; fuera de horario, mensaje automático y respuesta el siguiente día hábil antes de las 10:00.
- **Registro:** cada conversación se registra en el CRM el mismo día: contacto, ref, resumen y próximo paso. Lo que no se registra no cuenta para los objetivos.
- **Consentimiento:** no se envían mensajes promocionales masivos. Solo se escribe a quien inició la conversación, y para temas de su solicitud. Si pide no recibir más mensajes, se respeta y se marca en el CRM.
- **No se piden por WhatsApp** contraseñas, datos bancarios ni documentos de identidad.

## 7.2 Mensajes listos según la referencia

| ref del mensaje | Respuesta sugerida |
|---|---|
| demo / sol_*_demo / final_cta_demo | Hola, {{nombre}}, gracias por escribir. Soy {{responsable}}, de AG TECH EC. Para preparar la demostración, ¿me cuenta en una línea qué hace {{empresa}} en la cadena del cacao y si sus compradores ya les piden información de origen? Le propongo dos horarios: [opción 1] o [opción 2]. |
| diagnosis_result_* | Hola, {{nombre}}. Vi su resultado del diagnóstico: [bloque más débil] es donde más le conviene empezar. ¿Le parece si lo revisamos en una llamada de 20 minutos? Puedo [opción 1] o [opción 2]. |
| resource_* (checklist o guía) | Hola, {{nombre}}, gracias por descargar el [recurso]. Si al revisarlo le surge alguna duda, escríbame por aquí. ¿Qué punto del [recurso] le preocupa más hoy? |
| contact / whatsapp_float | Hola, {{nombre}}, gracias por escribir a AG TECH EC. ¿En qué le puedo ayudar? |
| Sin ref (escribió directo) | Hola, gracias por escribir a AG TECH EC. Soy {{responsable}}. ¿Me dice su nombre, su empresa y en qué podemos ayudarle? |

## 7.3 Mensajes frecuentes

**Fuera de horario (automático):**

> Gracias por escribir a AG TECH EC. Nuestro horario es de lunes a viernes, 08:30 a 17:30 (hora de Ecuador). Le responderemos el siguiente día hábil a primera hora. Oficina en Quito: +593 2 515 5524.

**Preguntan el precio por WhatsApp:**

> Depende del tamaño de la operación y de lo que necesite registrar. Para darle una cifra útil necesito entender su caso: ¿lo vemos en una llamada de 20 minutos? [Actualizar cuando exista el modelo de precios.]

**Preguntan si certificamos el EUDR:**

> Terra Link no certifica: organiza la información que usted o su comprador necesitan para la debida diligencia (geolocalización, entregas, lotes, riesgo y evidencia) y la exporta en un expediente. La declaración la presenta el operador. Con gusto se lo muestro en una demostración.

**Seguimiento sin respuesta (una sola vez, a los 3 días):**

> Hola, {{nombre}}, le escribo por la demostración que solicitó. Si sigue interesado, dígame qué día le viene bien. Si ahora no es buen momento, no hay problema.

# 8. Fichas comerciales por segmento

Una ficha por segmento para enviar después de la demo (correo D5) o cuando pidan “más información”. El texto se puede pegar en la plantilla A4 del brand book y exportar a PDF.

## 8.1 Exportadores y procesadores

**Exporte cacao con su origen documentado, lote por lote.**

Terra Link relaciona cada lote con las entregas, productores y parcelas que lo componen, registra su procesamiento y prepara expedientes de debida diligencia para sus compradores.

**Lo que resuelve**

- Responder en horas, no en días, cuando un comprador pide el origen de un lote.
- Mantener el vínculo con las entregas aunque el cacao se fermente, seque o mezcle.
- Cuadrar kilos recibidos, pérdidas por etapa y kilos despachados.

**Incluye hoy:** registro de entregas, lotes, etapas internas y embarques · balance de cantidades con pérdidas por etapa · evaluación de riesgo explicable, mitigación y verificación · expediente exportable en PDF, JSON y GeoJSON.

**No incluye:** no presenta la declaración ante autoridades · no certifica cumplimiento EUDR ni origen libre de deforestación · conectores ERP: por proyecto · envío a EUDR-IS/TRACES: próximamente.

**Siguiente paso:** piloto con uno de sus embarques. Contacto: {{responsable}} · agtech.ec · Tel. +593 2 515 5524 · WhatsApp +593 98 778 1303 · Av. de los Shyris N35-174 y Suecia, Quito, Ecuador.

## 8.2 Acopiadores, cooperativas y asociaciones

**Ordene el origen de sus productores desde la recepción.**

Terra Link centraliza productores, parcelas y entregas en un solo registro, georreferencia cada parcela y conforma lotes que conservan la relación con su origen.

**Lo que resuelve**

- Dejar los cuadernos y hojas sueltas: un registro por productor con sus parcelas.
- Parcelas con ubicación válida: punto si son menores de 4 ha, polígono desde 4 ha.
- Responder al exportador sin depender de la memoria del equipo.

**Incluye hoy:** registro de productores, parcelas y entregas · validación de geometría según la superficie · lotes con origen trazable · expedientes en PDF, JSON y GeoJSON.

**No incluye:** no reemplaza la visita de campo · envío a EUDR-IS/TRACES: próximamente (lo presenta el operador).

**Siguiente paso:** piloto con los productores de un centro de acopio. Contacto: {{responsable}} · agtech.ec · Tel. +593 2 515 5524 · WhatsApp +593 98 778 1303 · Av. de los Shyris N35-174 y Suecia, Quito, Ecuador.

## 8.3 Compradores internacionales

**Reciba el origen y la evidencia del cacao que compra.**

Sus proveedores que usan Terra Link pueden enviarle expedientes estructurados por lote, con productores, parcelas georreferenciadas, evaluación de riesgo y evidencia vinculada.

**Lo que resuelve**

- Un mismo formato para todos los proveedores que lo adopten.
- Parcelas en GeoJSON, listas para su herramienta de mapas.
- Documentos con contexto: cada evidencia ligada a su entrega, lote o evaluación.

**Incluye hoy:** expedientes por lote preparados por su proveedor · formatos abiertos PDF, JSON y GeoJSON · riesgo, mitigación y evidencia incluidos.

**Incluye además:** portal del comprador y pasaporte QR. **No incluye:** no sustituye su propia debida diligencia · envío a EUDR-IS/TRACES: próximamente.

**Siguiente paso:** revisar un expediente de ejemplo y elegir los proveedores a los que presentarlo. Contacto: {{responsable}} · agtech.ec · Tel. +593 2 515 5524 · Av. de los Shyris N35-174 y Suecia, Quito, Ecuador.

## 8.4 Enterprise

**Trazabilidad del cacao integrada con sus sistemas.**

API REST documentada, datos aislados por organización, registro de auditoría y expedientes exportables para conectar la trazabilidad con sus procesos.

**Lo que resuelve**

- Llevar la información de origen a su ERP, compras o BI.
- Separar los datos de cada unidad o proveedor con accesos controlados.
- Saber quién registró qué y cuándo.

**Incluye hoy:** API REST versionada (OpenAPI) · aislamiento por organización · registro de auditoría de solo anexado con exportación CSV · expedientes PDF, JSON y GeoJSON.

**No incluye:** SSO: próximamente · conectores preconstruidos con ERP (se diseñan por proyecto) · envío a EUDR-IS/TRACES: próximamente.

**Siguiente paso:** sesión técnica con su equipo para definir el primer caso de integración. Contacto: {{responsable}} · agtech.ec · Tel. +593 2 515 5524 · Av. de los Shyris N35-174 y Suecia, Quito, Ecuador.

# 9. Pendientes para completar el kit

| Pendiente | Por qué importa | Responsable |
|---|---|---|
| Modelo de precios (planes, variables: productores, volumen, usuarios) | Objeción de precio, propuesta y WhatsApp lo necesitan | Dirección |
| Definición del piloto: duración, alcance, criterios de éxito, costo o gratuidad | Es el siguiente paso que proponen todos los guiones | Dirección + Producto |
| Plantilla de propuesta comercial | Depende de los dos puntos anteriores | Comercial |
| Presentación comercial (deck) | Para reuniones con varias personas; formato a decidir | Marketing |
| Calendario de reservas y enlace de reunión | Correos D1, D2 y D4 | Comercial |
| Horario de atención oficial (el kit usa 08:30–17:30 como referencia) | Correos, WhatsApp y SLA | Dirección |
| Ubicación del alojamiento de datos y contrato de tratamiento | Objeción de confidencialidad | Legal + Tecnología |
| Confirmar con Producto: exportación CSV de auditoría y autenticación por token | Sesión técnica Enterprise | Producto |
| Nombre y cargo de los responsables comerciales | Firma de correos y WhatsApp | Dirección |
