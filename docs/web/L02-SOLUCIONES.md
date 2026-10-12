# L02 — Landings de solución por segmento

**Fase:** Marketing Web / Funnel V1 · **Estado:** Implementado (pendiente de revisión comercial y legal) · **Fecha:** 2026-10-04
**Rutas:** `/soluciones` · `/soluciones/exportadores` · `/soluciones/cooperativas` · `/soluciones/compradores` · `/soluciones/enterprise`
**Fuente única del copy:** `apps/marketing/src/content/marketing/solutions.ts` (este documento se genera a partir de ese archivo)

## 1. Objetivo

Páginas de fondo de embudo (BOFU) que reciben el tráfico de S07 de la Home y del menú *Soluciones*. Cada una explica, para un tipo de organización, qué registra, qué entrega y qué verá en una demostración, y conduce a **Solicitar una demostración** con el segmento preseleccionado.

## 2. Estructura común (plantilla `SolutionPageView`)

| # | Bloque | Contenido | CTA |
|---|---|---|---|
| 1 | Hero | Migas de pan, eyebrow, H1, subtítulo, dato propio del segmento | Demo (primario) · Diagnóstico |
| 2 | Retos | 3 problemas reconocibles del segmento | — |
| 3 | Capacidades | 4–5 capacidades **verificadas en el repositorio**, con detalle técnico opcional | — |
| 4 | Recorrido | Flujo de 4–5 pasos aplicado al segmento | — |
| 5 | Demostración | Secuencia real de la demo (apertura de demo del manual TL) | Demo |
| 6 | Alcance | “Incluye hoy” / “No incluye” + nota de responsabilidad | — |
| 7 | FAQ | 4 preguntas con `<details>` nativo + JSON-LD `FAQPage` | — |
| 8 | Otras soluciones | Enlaces a los otros 3 segmentos | — |
| 9 | CTA final | Título específico del segmento | Demo · Diagnóstico |

**Decisiones de diseño:** la sección *Alcance* aplica el valor de honestidad del brand book (§05, §10): lo que no existe se declara como “no disponible todavía” o “en desarrollo”, nunca se omite si el segmento lo esperaría. El CTA primario es la demo (inverso a la conversión final de la Home), porque el visitante ya eligió su segmento.

## 3. Analítica

| Evento | Disparador | Campos clave |
|---|---|---|
| `SOLUTION_PAGE_VIEWED` | Carga de la landing | `section=sol_{id}`, `segment_id` |
| `DEMO_CTA_CLICKED` | CTA de demo (hero, bloque demo, final) | `cta_id=sol_{id}_{hero|demo_block|final}_demo` |
| `DIAGNOSIS_CTA_CLICKED` | CTA de diagnóstico | `cta_id=sol_{id}_{hero|final}_diagnosis` |
| `FAQ_OPENED` | Apertura de una pregunta | `cta_id=sol_{id}_faq_{n}` |
| `CTA_CLICKED` | Enlace a otra solución | `cta_id=sol_{id}_other_{otro}` |

El enlace de demo lleva `?segmento={id}` y el formulario preselecciona el tipo de organización; los UTM se conservan.

## 4. Criterios de aceptación

- **Given** un visitante en `/soluciones/exportadores?utm_source=x` **When** pulsa “Solicitar una demostración” **Then** llega a `/demo?segmento=exportadores&utm_source=x` con “Exportador o procesador” preseleccionado. ✅ verificado
- **Given** cualquier landing **When** se analiza con axe (WCAG 2 A/AA) **Then** no hay violaciones. ✅ verificado (exportadores e índice)
- **Given** un viewport de 390 px **When** se recorre la página **Then** no hay scroll horizontal. ✅ verificado
- **Given** JavaScript deshabilitado **When** se abre una pregunta frecuente **Then** se despliega (`<details>`). ✅ por diseño
- **Given** el copy **When** se revisa con la lista negra de H01-COPY §1 **Then** no hay claims de certificación ni capacidades no disponibles. ⏳ revisión legal

## 5. Copy por segmento

### Exportadores y procesadores · `/soluciones/exportadores`

**Meta title:** Trazabilidad para exportadores y procesadores de cacao  
**Meta description:** Relacione cada lote con sus entregas, productores y parcelas, registre el procesamiento y prepare expedientes de debida diligencia en PDF, JSON y GeoJSON.

**H1:** Exporte cacao con su origen documentado, lote por lote.  
**Subtítulo:** Relacione cada lote con las entregas, productores y parcelas que lo componen, registre su procesamiento y prepare expedientes de debida diligencia para sus compradores.  
**Dato del segmento:** Recepción · fermentación · secado · almacenamiento · empaque · embarque

**Lo que hoy cuesta responder**

- **Solicitudes de compradores** — Cada comprador pide origen y evidencia por lote, y reunir esa información lleva días de búsqueda.
- **Origen que se pierde en planta** — Al fermentar, secar y almacenar, se diluye la relación entre el lote que sale y las entregas que entraron.
- **Cantidades que no cuadran** — Kilos recibidos, pérdidas por etapa y kilos despachados viven en registros distintos.

**Cómo le ayuda Terra Link** (Capacidades disponibles hoy en la plataforma.)

- **Lotes con origen** — Conforme un lote a partir de varias entregas identificadas; cada una conserva su productor, parcela, fecha y kilos.
- **Procesamiento y pérdidas** — Registre cada etapa con cantidad antes, cantidad después y pérdida; el saldo del lote se actualiza en la misma operación. *(Etapas: recepción, pesaje, fermentación, secado, almacenamiento y empaque.)*
- **Embarques** — Vincule los lotes despachados con su embarque, destino, cantidad y fecha.
- **Riesgo y mitigación** — Consulte los factores de riesgo de cada lote, registre acciones de mitigación y verificaciones externas.
- **Expediente de debida diligencia** — Avance el caso por estados, de borrador a listo, y expórtelo en PDF, JSON o GeoJSON. *(Incluye entregas, productores, parcelas, etapas, riesgo, evidencia y registro de eventos.)*

**El recorrido que queda registrado:** Entregas (Productor, parcela, kilos y fecha) → Lote (Varias entregas, un origen trazable) → Procesamiento (Etapas con pérdidas) → Embarque (Destino y cantidad) → Expediente (PDF · JSON · GeoJSON)

**Lo que verá en la demostración** — Usamos datos de ejemplo identificados o, si lo prefiere, un recorrido con su propia operación.

1. Partimos de un embarque y bajamos al lote que lo compone.
2. Revisamos las entregas, productores y parcelas de ese lote.
3. Vemos las etapas de procesamiento y el balance de cantidades.
4. Abrimos la evaluación de riesgo, sus factores y la evidencia vinculada.
5. Exportamos el expediente y señalamos la información que falta.

**Alcance — incluye hoy:** Registro de entregas, lotes, etapas internas y embarques. · Balance de cantidades con pérdidas por etapa. · Evaluación de riesgo explicable, mitigación y verificación. · Expediente exportable en PDF, JSON y GeoJSON.  
**No incluye:** No presenta la declaración ante autoridades por usted. · No certifica cumplimiento EUDR ni origen libre de deforestación. · Importación masiva desde Excel: no disponible todavía.  
**Nota:** La evaluación final y la declaración de debida diligencia corresponden al operador.

**Preguntas frecuentes**

- **¿Puedo formar un lote con entregas de varios productores?** Sí. Un lote puede recibir varias entregas, y cada una conserva su productor, su parcela, su fecha y sus kilos.
- **¿Se registran las pérdidas del procesamiento?** Sí. Cada etapa guarda la cantidad antes, la cantidad después y la pérdida. El sistema rechaza pérdidas mayores al saldo del lote.
- **¿En qué formatos sale el expediente?** En PDF para lectura, en JSON para sistemas y en GeoJSON para revisar las parcelas en una herramienta de mapas.
- **¿Terra Link certifica el cumplimiento EUDR?** No. Organiza la información que su equipo necesita para la debida diligencia; la evaluación y la declaración siguen siendo responsabilidad del operador.

**CTA final:** Siga uno de sus lotes desde el embarque hasta la parcela — En la demostración recorremos su caso y le mostramos qué información ya tiene y cuál falta.

---

### Acopiadores, cooperativas y asociaciones · `/soluciones/cooperativas`

**Meta title:** Trazabilidad para acopiadores, cooperativas y asociaciones de cacao  
**Meta description:** Centralice productores, parcelas georreferenciadas y entregas, y conforme lotes que conservan la relación con su origen.

**H1:** Ordene el origen de sus productores desde la recepción.  
**Subtítulo:** Centralice productores, parcelas y entregas en un solo registro, georreferencie cada parcela y conforme lotes que conservan la relación con su origen.  
**Dato del segmento:** Parcela menor a 4 ha: punto · 4 ha o más: polígono

**Lo que hoy cuesta ordenar**

- **Registros en cuadernos y hojas** — Los datos de socios, fincas y entregas están repartidos entre cuadernos, hojas de cálculo y mensajes.
- **Parcelas sin ubicación clara** — Muchas parcelas no tienen coordenadas o polígono, o no se sabe a qué productor pertenecen.
- **Preguntas del exportador** — Cuando el exportador pide el origen de un lote, reconstruirlo depende de la memoria del equipo.

**Cómo le ayuda Terra Link** (Capacidades disponibles hoy en la plataforma.)

- **Registro de productores** — Un registro por productor, con sus parcelas asociadas y un código único dentro de su organización.
- **Parcelas georreferenciadas** — Cada parcela guarda su superficie y su geometría en coordenadas geográficas (WGS 84). *(Menos de 4 ha se registra como punto; desde 4 ha, como polígono. El sistema valida la regla.)*
- **Entregas vinculadas** — Cada entrega queda asociada a un productor y a una parcela, con kilos y fecha.
- **Lotes de acopio** — Agrupe entregas en lotes sin perder el vínculo con cada productor y parcela.
- **Información para compartir** — Prepare expedientes exportables para el exportador o comprador que los solicite.

**El recorrido que queda registrado:** Productor (Código y datos) → Parcela (Punto o polígono) → Entrega (Kilos y fecha) → Lote (Entregas agrupadas) → Expediente (Para su comprador)

**Lo que verá en la demostración** — Usamos datos de ejemplo identificados o, si lo prefiere, algunos productores de su organización.

1. Registramos un productor y sus parcelas.
2. Vemos cómo se valida la geometría según la superficie.
3. Recibimos entregas y las vinculamos a cada parcela.
4. Conformamos un lote y revisamos de dónde viene cada kilo.
5. Exportamos la información que pediría su exportador.

**Alcance — incluye hoy:** Registro de productores, parcelas y entregas por organización. · Validación de geometría: punto o polígono según la superficie. · Conformación de lotes con origen trazable. · Exportación de expedientes en PDF, JSON y GeoJSON.  
**No incluye:** Captura en campo sin conexión desde el móvil: en desarrollo. · Visualización de parcelas en mapa dentro de la plataforma: en desarrollo. · No verifica en terreno la ubicación de las parcelas.  
**Nota:** La exactitud de las coordenadas depende de cómo se levanten en campo.

**Preguntas frecuentes**

- **¿Cómo se registra una parcela?** Con su superficie y su geometría. Una parcela menor a 4 hectáreas se registra como punto; desde 4 hectáreas, como polígono.
- **¿Un productor puede tener varias parcelas?** Sí. Cada parcela queda vinculada a su productor y cada entrega indica de qué parcela proviene.
- **¿Cómo comparto la información con el exportador?** Exportando el expediente del lote en PDF, JSON o GeoJSON. Hoy no existe un acceso directo del exportador a su cuenta.
- **¿Necesito internet en el campo?** Hoy el registro se hace en la plataforma web. La captura móvil sin conexión está en desarrollo.

**CTA final:** Vea cómo quedaría el registro de sus productores — En la demostración partimos de su forma actual de trabajo y le mostramos el siguiente paso.

---

### Compradores internacionales · `/soluciones/compradores`

**Meta title:** Origen y evidencia del cacao para compradores internacionales  
**Meta description:** Reciba de sus proveedores expedientes estructurados por lote con productores, parcelas georreferenciadas, riesgo y evidencia.

**H1:** Reciba el origen y la evidencia del cacao que compra.  
**Subtítulo:** Pida a sus proveedores expedientes estructurados por lote, con productores, parcelas georreferenciadas, evaluación de riesgo y evidencia vinculada.  
**Dato del segmento:** Un expediente por lote · PDF · JSON · GeoJSON

**Lo que hoy cuesta revisar**

- **Formatos distintos por proveedor** — Cada proveedor envía la información de origen en un formato diferente y con distinto nivel de detalle.
- **Geolocalización difícil de revisar** — Las coordenadas llegan en tablas o imágenes que no se pueden abrir en una herramienta de mapas.
- **Evidencia sin contexto** — Los documentos llegan sueltos, sin indicar a qué entrega, lote o evaluación corresponden.

**Qué recibe de un proveedor que usa Terra Link** (Información que su proveedor prepara y exporta desde la plataforma.)

- **Expediente por lote** — Lote, entregas, productores y parcelas en una sola estructura, con el estado del caso.
- **Parcelas en GeoJSON** — Geometrías listas para abrir en su sistema de información geográfica.
- **Riesgo y mitigación** — Factores de riesgo del lote, acciones de mitigación y verificaciones registradas.
- **Registro de eventos** — Historial de los eventos de la cadena incluido en el expediente.

**Cómo llega la información:** Proveedor registra (Entregas, lotes y etapas) → Evalúa el riesgo (Factores y mitigación) → Exporta el expediente (PDF · JSON · GeoJSON) → Usted revisa (En sus propias herramientas)

**Lo que verá en la demostración** — Le mostramos un expediente de ejemplo desde el lado del proveedor y desde el suyo.

1. Abrimos un expediente de ejemplo y su estructura.
2. Cargamos las parcelas en una herramienta de mapas.
3. Revisamos los factores de riesgo y la evidencia vinculada.
4. Comentamos cómo pedir este formato a sus proveedores.

**Alcance — incluye hoy:** Expedientes por lote preparados por su proveedor. · Formatos abiertos: PDF, JSON y GeoJSON. · Evaluación de riesgo, mitigación y evidencia incluidas.  
**No incluye:** Hoy no existe un portal o cuenta para compradores; recibe los archivos que exporta su proveedor. · No sustituye su propia debida diligencia. · La calidad del expediente depende de los datos que registra el proveedor.

**Preguntas frecuentes**

- **¿Necesito una cuenta en Terra Link?** No. Su proveedor exporta el expediente y se lo envía. Hoy no existe un portal para compradores.
- **¿Puedo abrir las parcelas en mi herramienta de mapas?** Sí. El formato GeoJSON se abre en la mayoría de los sistemas de información geográfica.
- **¿El expediente sustituye mi debida diligencia?** No. Le entrega información estructurada para su propio proceso de evaluación.
- **¿Cómo consigo que mis proveedores lo usen?** Podemos presentarles la plataforma. Escríbanos desde la página de demostración e indique qué proveedores le interesan.

**CTA final:** Revise un expediente de ejemplo con nuestro equipo — Le mostramos qué contiene y cómo pedirlo a sus proveedores de cacao.

---

### Empresas multinacionales · `/soluciones/enterprise`

**Meta title:** Trazabilidad de cacao para empresas multinacionales  
**Meta description:** API REST documentada, datos aislados por organización, registro de auditoría y expedientes exportables para integrar la trazabilidad del cacao.

**H1:** Trazabilidad del cacao integrada con sus sistemas.  
**Subtítulo:** API REST documentada, datos aislados por organización, registro de auditoría y expedientes exportables para conectar la trazabilidad con sus procesos.  
**Dato del segmento:** API REST v1 · OpenAPI · registro de auditoría de solo anexado

**Lo que hoy cuesta integrar**

- **Sistemas que no se hablan** — La información de origen vive fuera del ERP, del sistema de compras y de las herramientas de sostenibilidad.
- **Separación de datos** — Cada unidad o proveedor necesita que su información quede aislada y con accesos controlados.
- **Trazas auditables** — Auditoría y cumplimiento piden saber quién registró qué y cuándo.

**Cómo le ayuda Terra Link** (Capacidades técnicas disponibles hoy.)

- **API REST documentada** — Endpoints versionados bajo /api/v1, descritos en OpenAPI, con autenticación por token.
- **Datos aislados por organización** — Cada consulta se filtra por la organización del usuario autenticado; nunca por un identificador enviado por el cliente.
- **Registro de auditoría** — Eventos de la cadena guardados en un registro de solo anexado, con exportación en CSV.
- **Exportación estándar** — Expedientes en PDF, JSON y GeoJSON para sus herramientas de análisis y mapas.
- **Modelo de datos interoperable** — Eventos críticos de seguimiento (CTE) y datos clave (KDE) como base del modelo.

**Dónde encaja en su arquitectura:** Proveedores (Registran en Terra Link) → Terra Link (Trazabilidad y riesgo) → API REST (Consulta e integración) → Sus sistemas (ERP, compras, BI)

**Lo que verá en la sesión técnica** — Una sesión con su equipo de tecnología y de sostenibilidad.

1. Recorremos el modelo de datos y los eventos de la cadena.
2. Revisamos la especificación OpenAPI y la autenticación.
3. Mostramos el aislamiento por organización y el registro de auditoría.
4. Definimos juntos qué integración necesita y en qué orden.

**Alcance — incluye hoy:** API REST versionada y documentada en OpenAPI. · Aislamiento de datos por organización. · Registro de auditoría de solo anexado y exportación CSV. · Expedientes en PDF, JSON y GeoJSON.  
**No incluye:** Inicio de sesión único (SSO): no disponible todavía. · Conectores preconstruidos con ERP: se definen según cada proyecto. · Vista consolidada de varios proveedores en una sola cuenta: no disponible todavía.  
**Nota:** Construimos integraciones a partir de necesidades comprobadas de cada proyecto.

**Preguntas frecuentes**

- **¿La API es pública?** El acceso a la API se habilita dentro de un acuerdo de implementación, con credenciales por organización.
- **¿Cómo se separan los datos de cada organización?** Toda entidad operativa pertenece a una organización y la API aplica ese filtro en cada consulta a partir del usuario autenticado.
- **¿Hay conectores para mi ERP?** No hay conectores preconstruidos. La integración se diseña con su equipo usando la API y los formatos de exportación.
- **¿Se puede auditar quién hizo cada cambio?** Sí. Los eventos se guardan en un registro de auditoría de solo anexado que puede exportarse en CSV.

**CTA final:** Agende una sesión técnica con su equipo — Revisamos su arquitectura y definimos el primer caso de integración.

---

## 6. Pendientes

| Pendiente | Responsable |
|---|---|
| Revisión comercial del copy de los 4 segmentos | Comercial |
| Revisión legal de “Alcance” y FAQ sobre EUDR | Legal / Compliance |
| Confirmar con Producto: exportación CSV del registro de auditoría y autenticación por token para integraciones | Producto |
| Fotografía autorizada por segmento (opcional; hoy sin imágenes) | Marketing |
| Siguiente grupo: Recursos (WF-01), luego Plataforma, EUDR e Integraciones | — |
