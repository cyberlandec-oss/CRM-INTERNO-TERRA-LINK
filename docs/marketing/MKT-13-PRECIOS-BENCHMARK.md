% Precios y benchmark: propuesta para aprobación
%% Página /precios (borrador) · análisis de los tres documentos de benchmark entregados el 5-10-2026 · uso interno · no publicar la sección 4

## Resumen

Construí la página `/precios` con la propuesta de los documentos: Starter $299, Professional $699 (recomendado), Business $1.499 al mes, Enterprise desde $30.000 al año, un Piloto EUDR desde $2.500 y servicios adicionales. Está en la vista previa como **borrador**: no aparece en el menú, no se indexa en buscadores y lleva un aviso visible. Se integra a la Home y al menú cuando usted la apruebe.

Hice tres ajustes respecto a los documentos, por coherencia con la marca y por riesgo legal:

| Ajuste | Por qué |
|---|---|
| Las funciones que Terra Link aún no tiene aparecen como «Próximamente» | Análisis de deforestación, riesgo legal, portal de proveedores, monitoreo satelital, QR, SSO y marca blanca no existen hoy en la plataforma (L02). Venderlas como incluidas sería una promesa falsa |
| La comparativa pública usa **categorías de solución**, sin nombrar competidores ni poner estrellas | La tabla de estrellas de los documentos da 5/5 a Terra Link en todo, incluido lo que aún no existe; publicarla sería publicidad engañosa. Nombrar competidores con precios que cambian (algunos son «planificados» o de terceros) expone a reclamos |
| COGS, pisos de precio y descuentos máximos **no se publican** | Son política comercial interna (sección 4) |

# 1. Lo que muestra la página

| Bloque | Contenido |
|---|---|
| Encabezado | «Planes desde $299 al mes, según el tamaño de su cadena» · USD sin impuestos · fecha de actualización |
| 4 planes | Para quién · precio mensual y anual · límites (productores, parcelas, usuarios) · funciones con su estado · botón a demo con el plan en el enlace |
| Piloto EUDR | Desde $2.500 por 3–6 meses · hasta 500 productores y 1.000 parcelas · criterios de éxito por escrito |
| Tabla comparativa | 19 filas por grupo (capacidad, trazabilidad, riesgo, debida diligencia, integración, servicio) con «Disponible hoy», «Próximamente» o «Por proyecto» |
| Servicios | Implementación desde $1.500 · levantamiento $5–15/parcela · digitalización $500–5.000 · API complemento desde $299/mes · acompañamiento $100–200/h · imágenes de alta resolución desde $0,25/ha (próximamente) |
| Comparación de mercado | 4 categorías: herramientas geoespaciales, inteligencia de riesgo, cumplimiento integral y Terra Link, con enfoque, modelo de cobro, rango aproximado y qué no cubre cada una (Terra Link incluida) |
| Por qué Terra Link | Primer eslabón · precio publicado · en español y en Quito · honestidad sobre el alcance |
| Preguntas frecuentes | 6 preguntas (qué cuenta como productor o parcela, límites, implementación, impuestos, piloto, certificación) |

# 2. Funciones de los planes frente al producto actual

| Función propuesta en los documentos | Estado real hoy | Cómo aparece en la página |
|---|---|---|
| Productores, parcelas, geolocalización, polígonos | Disponible | Incluida en todos los planes |
| Lotes, procesamiento con pérdidas, embarques | Disponible | Incluida |
| Evaluación de riesgo, mitigación, verificación | Disponible (sin niveles básico/avanzado/premium) | Incluida en todos; no se diferencian niveles de riesgo hasta que Producto los defina |
| Evidencia y expediente PDF/JSON/GeoJSON | Disponible | Incluida |
| Registro de auditoría | Disponible | Incluida |
| API REST | Disponible | Starter: complemento · Professional: básica · Business: completa · Enterprise: a medida (los límites de cada nivel están por definir) |
| Análisis de deforestación / monitoreo satelital | No disponible | Próximamente |
| Riesgo legal y de tenencia | No disponible | Próximamente |
| Portal de proveedores | No disponible | Próximamente |
| Gestión de casos de riesgo | Parcial (el expediente avanza por estados) | No se lista como función aparte |
| QR | No verificado | No se lista |
| Integración ERP | Sin conectores; por proyecto | «Por proyecto» |
| SSO, marca blanca | No disponible | SSO: próximamente (Enterprise); marca blanca no se lista |
| Captura móvil sin conexión | En desarrollo | Próximamente en todos |

**Consecuencia comercial:** hoy los planes se diferencian sobre todo por límites, usuarios, API y soporte. Si Professional se vende a $699, conviene que al menos una función diferencial (por ejemplo, el análisis de deforestación) esté disponible pronto, o revisar el precio de lanzamiento.

# 3. Benchmark con estado de verificación

Solo para uso interno. Precios en la moneda publicada por cada empresa.

| Empresa | Categoría | Precio | Estado de la fuente |
|---|---|---|---|
| Orbify / EUDR.co | Geoespacial | $349 / $649 / $1.299 al mes (5.000 / 250.000 / 2,5 M ha al mes) | Según los documentos entregados; no pude abrir su página de precios para reconfirmar (directorios de software la listan) |
| EUDRSoftware.de | Cumplimiento | €499 / €999 al mes; Enterprise a cotizar | La propia empresa indica que son precios planificados y que está en beta gratuita |
| Coolset | Cumplimiento integral (incluye envío de la declaración a TRACES) | Sin precio público; «desde €6.000/año» según G2 (tercero) | Verifiqué el 7-10-2026 que su página de precios solo ofrece cotización |
| Meridia Verify | Inteligencia de riesgo | Cotización; planes por 50.000 / 500.000 / 5 M ha al año | Según los documentos entregados |
| Satelligence, Sourcemap, osapiens, KOLTIVA, Farmforce, Optchain, IntegrityNext, BanQu | Enterprise | Cotización; referencias de mercado de $30.000–100.000+/año (no oficiales) | Fuente secundaria; no usar como precio de ningún competidor |

**Diferencia importante frente a competidores:** varias plataformas de cumplimiento integral ya envían la declaración al sistema europeo (TRACES). Terra Link no lo hace. La página lo dice abiertamente en la fila de Terra Link («Qué no cubre»).

# 4. Política comercial interna (no publicar)

Valores tomados de los documentos. Los COGS son objetivos de modelo, no costos reales medidos.

| Plan | Precio de lista | COGS objetivo | Margen bruto | Piso comercial (70 %) | Piso financiero (55 %) | Descuento máximo | Precio mínimo comercial |
|---|---|---|---|---|---|---|---|
| Starter | $299 / mes | $75 | 74,9 % | $250 | $167 | 10 % | $269 |
| Professional | $699 / mes | $180 | 74,2 % | $600 | $400 | 14 % | $601 |
| Business | $1.499 / mes | $400 | 73,3 % | $1.333 | $889 | 10 % | $1.349 |
| Enterprise | $30.000 / año | $7.800 | 74,0 % | $26.000 | $17.333 | 15 % (20 % solo con autorización) | $25.500 |

Reglas propuestas en los documentos:

- Ventas no baja del precio mínimo comercial sin autorización de Dirección; el piso financiero solo por decisión estratégica excepcional.
- Nunca descontar sin reducir alcance (por ejemplo, «Professional Lite» a $499 con menos productores, parcelas, API y soporte).
- La implementación nunca es gratis por defecto; la API no se regala en planes pequeños; las imágenes premium se cobran por consumo.
- Enterprise se cotiza con fórmula: base $12.000 + $1/productor + $0,75/parcela + $0,50/ha + API e integraciones.

**Pendiente antes de oficializar:** calcular el COGS real (nube, base de datos, almacenamiento, mapas, imágenes, API, comunicaciones, soporte, campo) por productor, parcela, hectárea, lote y cliente.

# 5. Decisiones para aprobar

- [ ] Precios de los 4 planes y del piloto tal como están.
- [ ] Publicar Business con precio ($1.499) o como «a cotizar». Los documentos se contradicen: uno lo publica y otro recomienda no publicarlo todavía.
- [ ] Mantener Enterprise «desde $30.000/año» visible o solo «a medida».
- [ ] Límites de la API por plan (llamadas o registros).
- [ ] Descuento por pago anual (los documentos no lo definen; la página muestra el anual como 12 × mensual).
- [ ] Mantener la comparativa por categorías (recomendado) o nombrar competidores (requiere revisión legal y fuentes oficiales vigentes).
- [ ] Fecha estimada de las funciones «Próximamente» que se mencionan en los planes, o quitarlas.
- [ ] Integración: enlace «Precios» en el menú principal y bloque en la Home.
