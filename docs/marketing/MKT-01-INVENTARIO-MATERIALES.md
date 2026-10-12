# MKT-01 — Inventario de materiales: qué existe, qué falta y en qué orden crearlo

**Fecha:** 2026-10-04 · **Base:** MKT-00 (plan maestro) + lo construido en el sitio (H01, L02) y los manuales de marca.
**Leyenda:** ✅ existe · 🟡 parcial o inconsistente · ❌ falta · **P0** bloquea el arranque de los 90 días · **P1** necesario durante el primer mes · **P2** puede esperar.

## Avance (actualizado 2026-10-07)

| Paquete | Estado | Documento |
|---|---|---|
| 1. Base de captación | ✅ Hecho (pendiente revisión legal) | MKT-02 |
| 2. Imanes de leads | ✅ Hecho (pendiente revisión legal y comercial) | MKT-03 |
| 3. Nurturing + re-engagement + centro de preferencias | ✅ Copy listo; también en Word para copiar | MKT-04 · `MKT-04 Correos nurturing y re-engagement.docx` |
| 4. Diagnóstico | ✅ Implementado en `/diagnostico` y en la vista previa | MKT-05 |
| 5. Kit de conversión | ✅ Hecho, con presentación .pptx (precios y piloto en MKT-13; falta llevarlos a la presentación y la propuesta) | MKT-06 · `MKT-06 Kit de conversion.docx` |
| 6. Kit ABM | ✅ Plantillas, hoja y 18 cuentas investigadas (10 propuestas Tier 1) | MKT-07 · `MKT-07 Kit ABM.docx` + `MKT-07 Account Score ABM.xlsx` |
| 7. Medición (dashboards) | ✅ Especificación lista; se implementa con la herramienta | MKT-08 · `MKT-08 Especificacion de dashboards.docx` |
| 8. Fase 5 herramientas | ✅ Recomendación lista (Zoho para el MVP; prueba de concepto pendiente) | MKT-09 · `MKT-09 Fase 5 Seleccion de herramientas.docx` + `MKT-09 Matriz de herramientas Fase 5.xlsx` |
| CRM interno (scoring, workflows de correo, handoff, ABM, dashboards) | ✅ Construido el 7-10-2026 en `apps/crm`; en modo prueba hasta configurar servidor y SMTP | MKT-14 · `MKT-14 CRM interno.docx` |
| Precios | ✅ Página `/precios` aprobada y publicada el 7-10-2026, en el menú principal y el pie | MKT-13 · `MKT-13 Precios y benchmark para aprobacion.docx` |
| Material complementario | ✅ Páginas del sitio, blog (5 guías + 6 artículos de capacidades), presentación, calendario editorial, SEO, plantillas, cuentas Tier 1 y dossiers | MKT-10, MKT-11, MKT-12, presentación .pptx, MKT-07 actualizado |

**Pendientes que dependen de la empresa:** ver §2.7.

---

## 1. Diagnóstico rápido

La arquitectura funcional (workflows, scoring, datos, eventos) está completa. Lo que falta es casi todo **el material que esos workflows envían, muestran o usan**: el contenido de los imanes de leads, los correos de nurturing, el cuestionario de diagnóstico, los materiales de demo y de ABM, y las políticas legales. Sin ese material los workflows no tienen nada que ejecutar, aunque la herramienta ya estuviera elegida.

Además, revisando el plan contra el sitio aparecen **6 inconsistencias** que conviene resolver antes de crear material nuevo (§3).

---

## 2. Inventario por etapa del embudo (estado al 5 de octubre de 2026)

### 2.1 Base de marca y sitio

| Material | Estado | Dónde |
|---|---|---|
| Brand book AG TECH EC + manual Terra Link | ✅ | Pendiente: SVG maestros y cotejo del isotipo |
| Home H01 y landings de solución (4 + índice) | ✅ | Sitio y vista previa |
| Páginas Plataforma, EUDR, Integraciones, Nosotros | ✅ | `/plataforma`, `/eudr`, `/integraciones`, `/nosotros` (Nosotros sin nombres ni cifras hasta recibir datos) |
| Política de privacidad (LOPDP) + aviso en todos los formularios | ✅ borrador | `/privacidad` · pendiente razón social, RUC, correo de privacidad y revisión legal |
| Política de cookies y banner | ✅ borrador | `/cookies` |
| Convención de UTM | ✅ | MKT-02 |
| Dirección y teléfono de oficina en todo el material | ✅ | Pie del sitio, correos, PDF y Word |

### 2.2 TOFU / captación (WF-01)

| Material | Estado | Dónde |
|---|---|---|
| Formulario de 8 campos en todo el sitio | ✅ | Demo, contacto, recursos y diagnóstico |
| Checklist EUDR y Guía de trazabilidad (PDF) | ✅ | MKT-03 · `/recursos/*` |
| Landings de recursos y pantalla de entrega | ✅ | `/recursos/checklist-eudr`, `/recursos/guia-trazabilidad` |
| Calendario editorial 90 días | ✅ | `MKT-10 Calendario editorial 90 dias.xlsx` |
| Piezas para redes (24 posts + 4 carruseles) | ✅ textos | `MKT-10 Contenido LinkedIn y blog.docx` · el diseño se hace con las plantillas del brand book |
| Investigación de palabras clave / SEO | ✅ | Pestaña «Palabras clave» del calendario (sin volúmenes: medir con Search Console) |
| Blog `/blog` | ✅ | 5 artículos publicados con fuentes; el 6.º («Primer mes con la EUDR») queda como borrador hasta el 6-01-2027 |

### 2.3 MOFU / nurturing y diagnóstico

| Material | Estado | Dónde |
|---|---|---|
| WF-02 (10 correos) + 6 módulos por segmento + WF-06 (3 correos) | ✅ | MKT-04 · Word |
| Cuestionario y scoring del diagnóstico | ✅ | MKT-05 · `/diagnostico` |
| Informe de resultados del diagnóstico (plantilla) | ✅ | `MKT-11 Plantillas informe propuesta webinar.docx` §1 |
| Centro de preferencias / baja | ✅ | `/preferencias` |
| Webinar o demo grabada | 🟡 | Guion listo (MKT-11 §3); falta grabar |

### 2.4 BOFU / conversión (WF-04)

| Material | Estado | Dónde |
|---|---|---|
| 5 correos de demo, handoff, descubrimiento, guion de demo, objeciones, WhatsApp, fichas | ✅ | MKT-06 · Word |
| Presentación comercial | ✅ | `Terra Link Presentacion comercial.pptx` (13 diapositivas) |
| Plantilla de propuesta y piloto | 🟡 | MKT-11 §2 · precios y piloto ya definidos en MKT-13; falta pasarlos a la plantilla y confirmar las condiciones del piloto |

### 2.5 ABM (WF-05)

| Material | Estado | Dónde |
|---|---|---|
| Hoja de Account Score, buying committee y cobertura | ✅ | `MKT-07 Account Score ABM.xlsx` |
| Lista de cuentas investigadas (18) y propuesta Tier 1 (10) | ✅ preliminar | Pestañas «Cuentas» e «Investigación Tier 1» · validar niveles en cada dossier |
| Dossier, mapa de buying committee y secuencias por rol | ✅ | MKT-07 · Word |
| Materiales personalizados por cuenta | ✅ preliminar | `MKT-12 Dossiers cuentas Tier 1.docx`: 10 dossiers prellenados con hipótesis de valor y plan de 30 días |

### 2.6 Medición y tecnología

| Material | Estado | Dónde |
|---|---|---|
| Mapeo de eventos sitio → CRM | ✅ | MKT-02 |
| Especificación de dashboards | ✅ | MKT-08 |
| Selección de herramientas (Fase 5) | ✅ | MKT-09 · prueba de concepto pendiente |

### 2.7 Lo que falta y depende de la empresa

| Pendiente | Bloquea |
|---|---|
| Condiciones finales del piloto y decisiones abiertas de MKT-13 (descuento anual, límites de API, fechas de «Próximamente») | Propuesta y objeción de precio |
| Estado real del sistema (qué funciones están disponibles hoy) | Estado de las funciones en precios, plataforma, soluciones, blog y presentación |
| Razón social, RUC, correo de privacidad | Política de privacidad y pie de correos |
| Horario de atención oficial | Correos, WhatsApp y página de contacto |
| Historia, equipo y cifras de la empresa | Página Nosotros completa |
| Servidor del CRM, cuenta SMTP con SPF/DKIM/DMARC y usuarios del equipo (MKT-14 §9) | Envío real de correos y uso diario del CRM |
| Revisión legal | Publicación definitiva de políticas y textos EUDR |
| Grabación del webinar y diseño de las piezas de redes | Ejecución del calendario |
| Completar los «Sin dato» de cada dossier e identificar personas del buying committee | Primer contacto ABM |
| Publicar el 6.º artículo del blog el 6-01-2027 (quitar `draft: true` en `blog.ts`) | Calendario de enero |

---

## 3. Inconsistencias entre el plan y el sitio

### 3.1 Formulario distinto
El plan define 8 campos (nombre y apellido separados, cargo, mercado de destino, estado de trazabilidad). El formulario del sitio pide nombre completo, organización, email, país, tipo de organización (5 opciones) y mensaje. **Faltan cargo, mercado de destino y estado de trazabilidad**, que alimentan el Fit del Lead Score.
**Propuesta:** adoptar los 8 campos del plan en todos los formularios.

### 3.2 Los botones de WhatsApp saltan WF-01
Hoy todos los CTA de conversión abren WhatsApp. Eso **no crea contacto en el CRM, no captura UTM ni consentimiento y no inicia el scoring**, y el plan reserva WhatsApp para fases con intención y consentimiento. Además, los 100 leads del SMART no se podrían contar.
**Opciones:**
- **A (recomendada):** WhatsApp solo para intención crítica (demo, contacto). Recursos y diagnóstico vuelven a formulario. Coherente con WF-04 (“intención crítica → ventas”).
- **B:** formulario corto primero y WhatsApp en la página de agradecimiento, con el mensaje prellenado.
- **C:** mantener todo en WhatsApp y registrar cada conversación a mano en el CRM (no escala y pierde atribución).

### 3.3 Recursos prometidos que no existen
La Home y el menú ofrecen el Checklist EUDR y la Guía de trazabilidad. Hoy llevan a una página provisional o a WhatsApp.

### 3.4 Tipos de empresa distintos
El plan usa 8 tipos (incluye Productor y Fabricante); el sitio usa los 4 segmentos del brand book + “Otro”. **Propuesta:** el formulario usa los 8 tipos del plan, y cada tipo se asigna a un segmento de contenido (Exportador/Procesador → exportadores; Acopiador/Cooperativa/Productor → cooperativas; Importador/Fabricante → compradores; Enterprise se identifica por la cuenta, no por el tipo).

### 3.5 Políticas legales provisionales
El banner de cookies y los formularios enlazan a `/privacidad` y `/cookies`, que hoy dicen “Próximamente”.

### 3.6 Dos nombres para los mismos eventos
El sitio emite eventos de navegación (`DEMO_CTA_CLICKED`, `RESOURCE_SELECTED`…) y el plan define eventos de CRM (`DEMO_REQUESTED`, `CONTENT_DOWNLOADED`…). Son niveles distintos y está bien que convivan, pero falta la tabla que diga qué evento del sitio produce cuál del CRM (y cuáles no van al CRM).

---

## 4. Orden de creación propuesto

| Paquete | Contenido | Desbloquea |
|---|---|---|
| **1. Base de captación** | Decisión WhatsApp (§3.2) · formulario de 8 campos en el sitio · convención UTM · mapeo de eventos · política de privacidad y cookies (borrador para revisión legal) | Poder contar leads con atribución y consentimiento |
| **2. Imanes de leads** | Checklist EUDR · Guía de trazabilidad · 2 landings de recurso · página y correo de entrega | TOFU: los primeros leads |
| **3. Nurturing** | Secuencia WF-02 (núcleo + variantes) · centro de preferencias | MOFU |
| **4. Diagnóstico** | Cuestionario A–F · matriz de scoring operable · plantilla de informe · página funcional | WF-03 y paso a MQL/SQL |
| **5. Kit de conversión** | Correos WF-04 · handoff · guion de demo · deck · one-pagers · guía de descubrimiento · objeciones · playbook WhatsApp | 10 demos |
| **6. Kit ABM** | Hoja de Account Score · plantilla de dossier · lista Tier 1 (investigación) · secuencias por rol | Motor ABM |
| **7. Retención y medición** | Re-engagement · especificación de dashboards | Día 30 en adelante |
| **8. Fase 5** | Investigación y matriz de herramientas | Implementación técnica |

Los paquetes 1–2 pueden ejecutarse en paralelo con la Fase 5: el contenido es independiente de la herramienta.

---

## 5. Decisiones que necesito

1. **WhatsApp:** opción A, B o C (§3.2).
2. **Formulario:** ¿adoptamos los 8 campos del plan en todo el sitio? (§3.1)
3. **Primer paquete a crear.**
4. ~~¿Hay precios o modelo de piloto definidos?~~ Resuelto: MKT-13, publicado el 7-10-2026.
