# H01-COPY — Home AG TECH EC

**Fase:** Marketing Web / Funnel V1
**Documentos padre:** H01 · H01-BACKLOG-DETAIL · H01-WIREFRAME
**Estado:** Borrador v1.2 — ajustado tras H01-REPO-AUDIT y H01-BRAND-ALIGNMENT (2026-10-04)
**Ruta:** `/`
**Idioma:** Español (Ecuador) · trato de **usted**
**Siguiente documento:** H01-TECH-SPEC

---

## 0. Cómo usar este documento

- Cada bloque indica su **clave en `content/marketing/home.ts`** (T003), para que el texto pase a código sin reinterpretación.
- Los límites de palabras vienen de H01-WIREFRAME §6; el conteo aparece entre paréntesis cuando el límite es ajustado.
- `⚠ VALIDAR` marca afirmaciones que dependen de una capacidad real de Terra Link (T014) o de una decisión pendiente (DEC-xx). No se publican sin confirmación.
- `ALT` ofrece una alternativa para pruebas A/B futuras; la versión principal es la que se implementa.

---

## 1. Principios de voz

| Principio | Sí | No |
|---|---|---|
| Concreto y operativo | “Relacione cada lote con sus entregas y parcelas” | “Revolucione su cadena de valor” |
| Habla del trabajo del cliente | productores, parcelas, entregas, lotes | módulos, tablas, entidades |
| Prudente con lo regulatorio | “ayuda a organizar la información para la debida diligencia” | “garantiza / asegura / certifica el cumplimiento EUDR” |
| Sin cifras no verificables | — | “reduzca 80 % el tiempo”, “+500 productores” |
| Verbos en imperativo de usted | Organice, Registre, Evalúe | Organiza, Organizá |
| Verbos de marca (BB §10) | registrar, relacionar, revisar, compartir, verificar | “cumpla automáticamente”, “asegure” |
| Estado de cada capacidad | indicar si está *activa*, *en desarrollo* o *planificada* | presentar roadmap como disponible |
| Sin dramatismo regulatorio | “Revise alcance y evidencia” | urgencias, multas, plazos alarmistas |

**Arquitectura de marca (BB §11):** AG TECH EC firma el sitio; Terra Link es la plataforma. Escribir “Terra Link” en texto corriente y `TERRA LINK` solo en el logo. Fórmula de presentación: *“AG TECH EC presenta Terra Link, su plataforma de trazabilidad”*. Descriptor opcional: *“Plataforma de trazabilidad para cadenas agrícolas”*.
| Sin anglicismos innecesarios | trazabilidad hacia atrás / hacia adelante | se acepta *backward / forward* solo como término técnico secundario |

### Glosario fijo

| Término | Uso en la web |
|---|---|
| Productor | persona o finca que entrega cacao |
| Parcela | unidad de tierra georreferenciada |
| Entrega | recepción de cacao de un productor o proveedor |
| Lote | agrupación trazable de cacao en procesamiento o exportación |
| Evidencia | documentos, coordenadas y verificaciones asociadas al origen |
| Debida diligencia | proceso que realiza el operador; la plataforma lo **apoya**, no lo **ejecuta ni aprueba** |
| EUDR | Reglamento de la UE sobre productos libres de deforestación (primera mención: nombre completo) |

### Lista negra (T040)

`garantiza` · `certifica` · `certificado EUDR` · `cumplimiento asegurado` · `100 % trazable` · `aprobado por la UE` · `libre de deforestación` (aplicado al cliente o a su producto) · `sin riesgo` · `líder` · `el único` · `revolucionario`

**Lista negra temporal (capacidades aún no disponibles, H01-REPO-AUDIT §5):** `monitoreo satelital` · `imágenes satelitales` · `mapa de parcelas` · `cargue/suba documentos` · `app móvil de campo` · `importación desde Excel` · `código QR` · `portal del comprador` · `API pública`

---

## 2. SEO y metadatos · `home.meta`

| Campo | Texto | Long. |
|---|---|---|
| `title` | Trazabilidad y evidencia para cadenas de cacao · AG TECH EC | 59 car. |
| `description` | Organice productores, parcelas, entregas y lotes con geolocalización, evidencia y evaluación de riesgo. Trazabilidad de extremo a extremo para cacao. | 150 car. |
| `og.title` | Trazabilidad y evidencia para cadenas de cacao | — |
| `og.description` | AG TECH EC presenta Terra Link: del productor a la exportación, origen, evidencia y riesgo conectados. | — |
| `og.imageAlt` | Diagrama del flujo de trazabilidad de cacao desde el productor hasta la exportación | — |

---

## 3. S01 — Header · `home.header` (global)

| Clave | Texto |
|---|---|
| `nav.plataforma` | Plataforma |
| `nav.soluciones` | Soluciones |
| `nav.soluciones.items` | Exportadores y procesadores · Acopio y cooperativas · Compradores internacionales · Empresas multinacionales |
| `nav.eudr` | EUDR |
| `nav.recursos` | Recursos |
| `nav.recursos.items` | Checklist de preparación EUDR · Guía práctica de trazabilidad · Ver todos los recursos |
| `nav.nosotros` | Nosotros |
| `nav.contacto` | Contacto |
| `cta.demo` | Solicitar demo |
| `cta.demoMobileShort` | Demo |
| `cta.diagnosisMobile` | Evaluar mi trazabilidad |
| `a11y.openMenu` | Abrir menú |
| `a11y.closeMenu` | Cerrar menú |
| `a11y.skipLink` | Saltar al contenido |
| `a11y.logoAlt` | AG TECH EC — Inicio |

---

## 4. S02 — Hero · `home.hero`

**Eyebrow** · `eyebrow`
> Trazabilidad para la cadena del cacao

**H1** · `title` (11 palabras) — ✅ **Aprobado** (BB §07 y §33)
> Trazabilidad y evidencia para cadenas de cacao preparadas para nuevos mercados.

`ALT-A` (8): Del productor a la exportación, con evidencia en cada paso.
`ALT-B` (10): Sepa de dónde viene cada lote de cacao que exporta.

**Subtítulo** · `subtitle` (26 palabras)
> Organice productores, parcelas, entregas y lotes con geolocalización, evidencia y evaluación de riesgo en una sola plataforma de trazabilidad, desde el origen hasta la exportación.

**CTAs**
| Clave | Texto |
|---|---|
| `cta.primary` | Solicitar una demostración |
| `cta.secondary` | Evaluar mi trazabilidad |

**Línea de marca** · `trustLine`
> AG TECH EC presenta Terra Link, su plataforma de trazabilidad para la cadena del cacao.

**Alt del visual** · `visualAlt`
> Esquema que conecta productor, parcela, entrega y lote.

---

## 5. S03 — Problema · `home.problems`

**H2** · `title`
> ¿Puede demostrar el origen de su cacao cuando se lo piden?

**Intro** · `intro`
> Cuando la información vive en hojas de cálculo, cuadernos y correos, reconstruir la cadena se vuelve lento e incierto.

| `id` | Título | Descripción (≤ 25) | Enlace |
|---|---|---|---|
| `datos` | Datos fragmentados | Productores, parcelas y entregas están registrados en lugares distintos, con formatos que no coinciden entre sí. (16) | Cómo lo resolvemos → `#cap-trazabilidad` |
| `origen` | Origen difícil de reconstruir | Relacionar un lote exportado con los productores y parcelas que lo componen exige horas de búsqueda manual. (17) | Cómo lo resolvemos → `#cap-lotes` |
| `evidencia` | Evidencia dispersa | Documentos, coordenadas y verificaciones existen, pero no están vinculados a la entrega o al lote correspondiente. (16) | Cómo lo resolvemos → `#cap-documentos` |
| `regulacion` | Preparación regulatoria compleja | Organizar la información que requieren los procesos de debida diligencia consume tiempo que su equipo no tiene. (17) | Cómo lo resolvemos → `#cap-riesgo` |

`linkLabel`: Cómo lo resolvemos

---

## 6. S04 — Solución · `home.solution`

**Eyebrow** · `eyebrow`
> Terra Link · Plataforma de AG TECH EC

**H2** · `title`
> Terra Link conecta la información desde el origen hasta la exportación.

**Soporte** · `subtitle`
> Cada registro queda vinculado al siguiente, para que pueda seguir el cacao en cualquier punto de la cadena.

**Nodos** · `flow[]` ✅ Validado contra el modelo (H01-REPO-AUDIT §4)

| `id` | Etiqueta | `aria` / descripción corta |
|---|---|---|
| `productor` | Productor | Quién produce |
| `parcela` | Parcela | Dónde se produce |
| `entrega` | Entrega | Cuándo y cuánto se recibe |
| `procesamiento` | Procesamiento | Fermentación, secado, empaque |
| `lote` | Lote | Qué se agrupa y despacha |
| `evidencia` | Evidencia y riesgo | Qué lo respalda |
| `exportacion` | Exportación | A dónde va |

---

## 7. S05 — Cómo funciona · `home.howItWorks`

**H2** · `title`
> Cómo funciona

**Soporte** · `subtitle`
> Cuatro etapas para pasar de registros dispersos a información lista para revisar.

| `step` | Título | Descripción (≤ 15) |
|---|---|---|
| 01 | Organice el origen | Registre productores, organizaciones, proveedores y parcelas con su ubicación. (9) |
| 02 | Registre la operación | Documente entregas, recepción, procesamiento, inventario y conformación de lotes. (10) |
| 03 | Construya evidencia | Asocie documentos, coordenadas y verificaciones a cada registro de la cadena. (11) |
| 04 | Evalúe y prepare | Identifique riesgos, registre medidas de mitigación y prepare la información para la debida diligencia. (15) |

`cta.label`: Explorar plataforma

---

## 8. S06 — Capacidades · `home.capabilities`

**H2** · `title`
> Capacidades principales

**Soporte** · `subtitle`
> Todo lo necesario para seguir el cacao y respaldar su origen, en un mismo lugar.

| `id` | Título | Descripción (≤ 25) |
|---|---|---|
| `cap-trazabilidad` | Trazabilidad de extremo a extremo | Siga el cacao desde el productor y la parcela hasta el lote exportado, con cada paso registrado y vinculado. (19) |
| `cap-geolocalizacion` | Geolocalización y parcelas | Registre cada parcela con sus coordenadas o su polígono, vinculada a su productor y a sus entregas. (17) ✅ |
| `cap-lotes` | Gestión de lotes | Conforme lotes a partir de entregas identificadas y conserve la relación con su origen durante el procesamiento. (17) |
| `cap-documentos` | Documentos y evidencia | Vincule documentos y verificaciones a etapas, evaluaciones de riesgo y acciones de mitigación, y consúltelos cuando los necesite. (18) ✅ |
| `cap-riesgo` | Evaluación de riesgo | Identifique los lotes que requieren atención, conozca los factores de riesgo y registre mitigaciones y verificaciones. (17) ✅ |
| `cap-diligencia` | Debida diligencia | Prepare expedientes con origen, riesgo, mitigación y evidencia, exportables en PDF, JSON y GeoJSON. (14) ✅ |

`cardLinkLabel`: Ver más

---

## 9. S07 — Por tipo de organización · `home.segments`

**H2** · `title`
> Una plataforma, adaptada a su papel en la cadena

**Soporte** · `subtitle`
> Elija su tipo de organización para ver cómo AG TECH EC se aplica a su operación.

Segmentos según el brand book §08 (DEC-11 aprobada, 2026-10-04).

### Exportadores y procesadores · `exportadores`
- **Pitch (H3):** Exporte lotes con su origen documentado.
- ✓ Vincule cada lote con entregas, productores y parcelas. (8)
- ✓ Registre fermentación, secado y almacenamiento con sus pérdidas. (8) ✅
- ✓ Prepare expedientes de debida diligencia para sus compradores. (8)
- **CTA:** Ver solución para exportadores

### Acopiadores, cooperativas y asociaciones · `cooperativas`
- **Pitch (H3):** Ordene la recepción y el origen de sus productores.
- ✓ Centralice productores, parcelas y entregas en un solo registro. (10)
- ✓ Georreferencie cada parcela con coordenadas o polígono. (7) ✅
- ✓ Conforme lotes sin perder la relación con su origen. (9)
- **CTA:** Ver solución para acopio y cooperativas

### Compradores internacionales · `compradores`
- **Pitch (H3):** Reciba el origen y la evidencia del cacao que compra.
- ✓ Reciba de sus proveedores información de origen estructurada. (8)
- ✓ Revise expedientes con parcelas, riesgo y evidencia por lote. (9)
- ✓ Apoye sus propios procesos de debida diligencia. (7)
- **CTA:** Ver solución para compradores

### Empresas multinacionales · `enterprise`
- **Pitch (H3):** Integre la trazabilidad del cacao con sus sistemas.
- ✓ Conecte datos mediante una API REST documentada (OpenAPI). (8) ✅
- ✓ Datos aislados por organización y registro de auditoría. (8) ✅
- ✓ Expedientes exportables en PDF, JSON y GeoJSON. (7) ✅
- **CTA:** Ver solución para empresas

✅ Ajustado (H01-REPO-AUDIT §5 #5) — compradores: no existe acceso directo del comprador ni portal; la información llega mediante el expediente que exporta el proveedor. No prometer “acceso”, “portal” ni “visibilidad en tiempo real”.

✅ Enterprise: no prometer consolidación de varios proveedores en una sola cuenta, SSO ni integraciones con ERP concretos; hoy cada organización es un espacio aislado.

---

## 10. S08 — Trazabilidad E2E · `home.traceability`

**H2** · `title`
> Reconstruya la cadena en ambas direcciones

**Soporte** · `subtitle`
> Parta de un lote o de un productor y recorra cada vínculo registrado.

**Toggle** · `toggle`
| Clave | Texto |
|---|---|
| `backward.label` | Hacia atrás |
| `backward.hint` | *Backward traceability* |
| `forward.label` | Hacia adelante |
| `forward.hint` | *Forward traceability* |

**Estados**

| Estado | Título | Texto (≤ 25) |
|---|---|---|
| `backward` | Desde el lote hasta el origen | Elija un lote exportado e identifique las entregas, parcelas y productores que lo componen. (14) |
| `forward` | Desde el productor hasta cada envío | Elija un productor o una parcela y vea en qué lotes y exportaciones terminó su cacao. (16) |

**Ejemplo ilustrativo** · `example`
- Etiqueta: `Ejemplo ilustrativo`
- Backward: `Lote EXP-0142 → 3 entregas → 2 parcelas → 2 productores`
- Forward: `Productor P-0381 → 4 entregas → 2 lotes → 1 exportación`

**Nodos** (mayúsculas solo por estilo CSS, no en el texto): Productor · Parcela · Entrega · Procesamiento · Lote · Exportación

---

## 11. S09 — EUDR, riesgo y evidencia · `home.eudr`

**Eyebrow** · `eyebrow`
> Preparación EUDR

**H2** · `title`
> Organice la información que exige la debida diligencia

**Contexto** · `intro`
> El Reglamento de la Unión Europea sobre productos libres de deforestación (EUDR) exige a los operadores reunir información de origen y evaluar el riesgo de lo que comercializan. AG TECH EC le ayuda a tener esa información ordenada.

⚠ VALIDAR legal: no mencionar fechas de aplicación ni umbrales; cambian y quedarían desactualizados.

| `id` | Título | Texto |
|---|---|---|
| `geolocalizacion` | Geolocalización | Registre la ubicación de cada parcela de origen y vincúlela a sus productores y entregas. |
| `evidencia` | Evidencia y documentación | Mantenga los documentos y verificaciones de cada registro organizados y fáciles de consultar. |
| `riesgo` | Riesgo y debida diligencia | Identifique dónde hay riesgo, documente las medidas de mitigación y prepare la información para su evaluación. |

`cta.label`: Evaluar mi preparación

**Aviso de alcance** · `disclaimer` (obligatorio, visible)
> AG TECH EC ayuda a organizar la información necesaria para procesos de debida diligencia. No sustituye la evaluación del operador ni constituye una certificación.

---

## 12. S10 — Integraciones · `home.integrations` · P1

**H2** · `title`
> Conecte la trazabilidad con sus sistemas

**Texto** · `intro`
> Lleve la información de origen y evidencia a los sistemas que su organización ya utiliza.

| `id` | Texto | Estado |
|---|---|---|
| `api` | API REST documentada (OpenAPI) para integrar datos de trazabilidad | ✅ (no decir “pública”) |
| `exportacion` | Expedientes exportables en PDF, JSON y GeoJSON | ✅ |
| `interoperabilidad` | Modelo de datos basado en eventos críticos (CTE) y datos clave (KDE) | ✅ base |

Regla: S10 se publica con estas tres filas. El acceso a la API se ofrece bajo acuerdo (Enterprise), no como autoservicio.

`cta.label`: Conocer integraciones

---

## 13. S11 — Recursos · `home.resources`

**H2** · `title`
> Recursos para empezar

**Soporte** · `subtitle`
> Material práctico para revisar en qué punto está su operación.

| `id` | Etiqueta | Título | Descripción (≤ 20) | CTA |
|---|---|---|---|---|
| `checklist-eudr` | Checklist | Checklist de preparación EUDR | Revise punto por punto qué información de origen, evidencia y riesgo tiene organizada y qué le falta. (17) | Descargar checklist |
| `guia-trazabilidad` | Guía | Guía práctica de trazabilidad | Pasos concretos para organizar productores, parcelas, entregas y lotes en una cadena trazable. (13) | Descargar guía |

`allLink`: Ver todos los recursos

---

## 14. S12 — Conversión final · `home.finalCta`

**H2** · `title`
> ¿Quiere conocer el estado actual de la trazabilidad de su operación?

**Soporte** · `subtitle`
> Responda un diagnóstico breve y reciba una visión clara de lo que ya tiene organizado y de lo que conviene reforzar.

⚠ VALIDAR DEC-04: confirmar qué entrega el diagnóstico (resultado inmediato, informe por email o llamada).

| Clave | Texto |
|---|---|
| `cta.primary` | Evaluar mi trazabilidad |
| `cta.secondary` | Solicitar una demostración |
| `microcopy` | Sin costo y sin compromiso. |

`microcopy` con duración (“toma unos X minutos”) solo cuando el diagnóstico exista y se haya medido.

---

## 15. Footer · `site.footer` (global)

| Clave | Texto |
|---|---|
| `tagline` | AG TECH EC · Tecnología para trazabilidad de cadenas agrícolas. |
| `platformLine` | Terra Link es la plataforma de trazabilidad de AG TECH EC. |
| `col.plataforma` | Plataforma · Cómo funciona · Capacidades · Integraciones |
| `col.soluciones` | Exportadores y procesadores · Acopio y cooperativas · Compradores internacionales · Empresas multinacionales |
| `col.recursos` | Checklist de preparación EUDR · Guía práctica de trazabilidad · Todos los recursos |
| `col.empresa` | Nosotros · Contacto |
| `contact` | `[email de contacto]` · `[Ciudad], Ecuador` |
| `legal` | © 2026 AG TECH EC · Privacidad · Cookies · Preferencias de cookies |

---

## 16. Banner de consentimiento · `site.consent`

| Clave | Texto |
|---|---|
| `text` | Usamos cookies necesarias para que el sitio funcione y, con su permiso, cookies de analítica para entender cómo se utiliza. |
| `link` | Más información |
| `configure` | Configurar |
| `reject` | Rechazar |
| `accept` | Aceptar |
| `panel.necessary` | **Necesarias** — Permiten el funcionamiento básico del sitio. Siempre activas. |
| `panel.analytics` | **Analítica** — Nos ayudan a medir visitas y mejorar el contenido. |
| `panel.marketing` | **Marketing** — Permiten medir campañas y personalizar comunicaciones. |
| `panel.save` | Guardar preferencias |

---

## 17. Placeholders de páginas destino (DEC-05)

Texto genérico para rutas aún no construidas (`/plataforma`, `/soluciones/*`, `/eudr`, `/recursos/*`, `/nosotros`, `/contacto`, `/integraciones`):

| Clave | Texto |
|---|---|
| `title` | `[Nombre de la página]` |
| `body` | Estamos preparando esta sección. Mientras tanto, podemos mostrarle cómo AG TECH EC se aplica a su operación. |
| `cta.primary` | Solicitar una demostración |
| `cta.secondary` | Evaluar mi trazabilidad |

Para `/recursos/*`, sustituir `body` por: “Este recurso estará disponible muy pronto. Déjenos su correo y se lo enviaremos en cuanto esté listo.”

---

## 18. Checklist de revisión T040 (antes de publicar)

- [ ] Ningún término de la lista negra (§1) aparece en la Home, metadatos ni alt text.
- [ ] El aviso de alcance de S09 está visible y es legible (≥ 14 px).
- [ ] Toda mención a EUDR describe apoyo a la debida diligencia, no cumplimiento.
- [ ] Ninguna cifra, logo, testimonio o sello sin evidencia y autorización.
- [ ] Cada ⚠ VALIDAR fue confirmado o el texto se ajustó.
- [ ] Los nodos de S04 y S08 corresponden al modelo de Terra Link (T014).
- [ ] Trato de usted consistente en toda la página.
- [ ] Ortografía y tildes revisadas (incluidas mayúsculas: “Ecuador”, “Unión Europea”).

**Responsables de aprobación:** Comercial (mensaje y segmentos) · Producto (capacidades) · Legal/Cumplimiento (S09, consentimiento, placeholders).

---

## 19. Resumen de validaciones

| # | Afirmación | Sección | Estado |
|---|---|---|---|
| 1 | Nodos del flujo | S04, S08 | ✅ Validado (REPO-AUDIT §4) |
| 2 | Coordenadas o polígono por parcela | S06 | ✅ Validado; se eliminó “en el mapa” |
| 3 | Riesgo, mitigación y verificación | S06, S09 | ✅ Validado |
| 4 | Etapas de procesamiento | S04, S07 | ✅ Ajustado: sin “mezcla” |
| 5 | Acceso de compradores | S07 | ✅ Ajustado: reciben expedientes del proveedor |
| 6 | API, exportación, interoperabilidad | S10 | ✅ Ajustado: API documentada (no pública), PDF/JSON/GeoJSON, KDE/CTE |
| 7 | Qué entrega el diagnóstico | S12 | ⏳ Pendiente — Comercial (DEC-04) |
| 8 | Redacción del contexto EUDR y del aviso | S09 | ⏳ Pendiente — Legal |
| 9 | Nombre de marca: AG TECH EC vs Terra Link | Todo | ✅ Resuelto por BB §11 (pendiente ratificación legal) |
| 10 | Segmentos de S07 | S07 | ✅ Resuelto — DEC-11: segmentos del brand book |
