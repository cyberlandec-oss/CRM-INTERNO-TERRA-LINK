# H01-BRAND-ALIGNMENT — Alineación de H01 con los manuales de marca

**Fecha:** 2026-10-04
**Fuentes:** *AG TECH EC Brand Book V1.1* (28-09-2026) · *Terra Link Manual de Identidad V1.0* (26-09-2026)
**Afecta a:** H01-WIREFRAME · H01-COPY · H01-REPO-AUDIT · futura H01-TECH-SPEC
**Estado de las fuentes:** ambos manuales son versiones de trabajo. Tienen puntos pendientes de cierre (ver §8).

---

## 1. Decisiones que los manuales resuelven

| ID | Pregunta | Respuesta según los manuales | Fuente |
|---|---|---|---|
| **DEC-09** Marca | ¿AG TECH EC o Terra Link? | **AG TECH EC firma el sitio y la comunicación institucional; Terra Link es la plataforma.** El lockup de producto es exactamente `TERRA LINK`, sin lema. Fórmula recomendada: *“AG TECH EC presenta Terra Link, su plataforma de trazabilidad”*. No fusionar ambos logos. | BB §11 |
| **DEC-10** Dominio | ¿Dominio público? | El brand book usa **`agtech.ec`** en papelería y firma; el manual Terra Link usa `correo@terralink.ec` como ejemplo. Propuesta: `agtech.ec` para el sitio público y un subdominio para la plataforma (ej. `app.agtech.ec`). El registro de dominio sigue en *por verificar*. | BB §31-32 · TL p. 26 |
| H1 del hero | ¿Hipótesis o aprobado? | **Aprobado:** “Trazabilidad y evidencia para cadenas de cacao preparadas para nuevos mercados.” | BB §07, §33 |
| CTAs | ¿Textos definitivos? | **Aprobados:** “Solicitar una demostración” (principal) y “Evaluar mi trazabilidad” (diagnóstico). | BB §09, §33 |
| Tipografía | ¿Qué fuente? | **Inter** (alternativas: system-ui, Noto Sans). Inter tiene licencia libre SIL OFL; aun así los manuales piden confirmar la licencia antes de producción. | BB §18 · TL p. 10 |
| Paleta | ¿Qué colores? | 6 colores de marca + 4 colores de estado solo para producto (ver §3). | BB §17 · TL p. 9 |
| Iconos | ¿Estilo? | Retícula 24 × 24, trazo 1,75–2 px, esquinas redondeadas, siempre con etiqueta de texto. | BB §19 · TL p. 18 |
| Imágenes | ¿Fotos o ilustración? | Fotos reales solo con autorización; si no hay, **diagramas planos rotulados “esquema” o “datos de ejemplo”**. Prohibido stock o imágenes generadas como evidencia. | BB §20-21 · TL p. 21 |

---

## 2. Arquitectura de marca aplicada a la web

| Lugar | Qué marca aparece | Regla |
|---|---|---|
| Header (logo, inicio) | **AG TECH EC** (wordmark corporativo) | Firma del sitio |
| Footer, © y metadatos de organización | **AG TECH EC** | Entidad pública |
| S04 Solución, nav “Plataforma”, página `/plataforma` | **Terra Link** como nombre de la plataforma | Introducir con la fórmula de BB §11 |
| Visuales de producto, capturas, diagramas de flujo | Logo **TERRA LINK** (lockup o isotipo) | Nunca junto al wordmark AG TECH EC formando un logo nuevo |
| Favicon | Isotipo Terra Link *o* monograma AG TECH EC | ⏳ Decisión pendiente (ver §8). Propuesta: isotipo Terra Link, el único con versión de favicon especificada |
| Textos corrientes | “Terra Link” con mayúsculas iniciales | `TERRA LINK` solo en el logo (TL p. 6) |
| Descriptor | “Plataforma de trazabilidad para cadenas agrícolas” | Cuando aporte contexto (BB §11) |

---

## 3. Design tokens para `apps/marketing`

Sustituyen a los tokens del dashboard actual (`--ink`, `--paper`, `--lime`, Space Grotesk, DM Mono). Esos tokens **no están alineados con la marca** y no se reutilizan.

### Color de marca

| Token | Hex | Uso en la web |
|---|---|---|
| `--color-bosque` | `#173D35` | Fondos institucionales (S09, footer), encabezados |
| `--color-operacion` | `#2B6650` | Botón primario, enlaces, señal de marca |
| `--color-hoja` | `#B4CF8B` | Acento y dato destacado; **nunca texto sobre marfil** |
| `--color-marfil` | `#F5F2E9` | Fondo principal y superficies editoriales |
| `--color-cacao` | `#C47F54` | Acento de origen: nodos, líneas, iconos decorativos; **nunca texto ni fondo de botón** |
| `--color-tinta` | `#172B29` | Texto principal |
| `--color-blanco` | `#FFFFFF` | Tarjetas, texto sobre bosque/operación |

### Color de estado (solo producto)

`#28784B` validado · `#895A15` revisión · `#A33C38` bloqueo · `#285D88` en proceso. **No se usan en la Home**, salvo en un diagrama que represente estados de producto y lleve etiqueta de texto.

### Contraste verificado (WCAG 2.x)

| Combinación | Ratio | Uso permitido |
|---|---|---|
| Tinta sobre marfil | 13,3 | ✅ Todo texto |
| Bosque sobre marfil | 10,7 | ✅ Todo texto |
| Operación sobre marfil / blanco | 6,0 / 6,7 | ✅ Enlaces y texto |
| Blanco sobre operación | 6,7 | ✅ Botón primario |
| Blanco / marfil sobre bosque | 12,0 / 10,7 | ✅ Secciones oscuras |
| Hoja sobre bosque | 7,0 | ✅ Eyebrows y datos en S09 |
| Tinta / bosque sobre hoja | 8,7 / 7,0 | ✅ Etiquetas o chips con fondo hoja |
| Tinta sobre cacao | 4,6 | ⚠ Solo AA justo; evitar |
| Cacao sobre bosque | 3,7 | ⚠ Solo texto grande (≥ 24 px) o decoración |
| Blanco sobre cacao | 3,2 | ❌ No usar en botones ni texto |
| Cacao sobre marfil | 2,9 | ❌ No usar para texto |
| Hoja sobre marfil | 1,5 | ❌ No usar para texto ni bordes informativos |

### Tipografía

| Token | Valor (TL p. 10) |
|---|---|
| `--font-sans` | Inter vía `next/font/google`, `display: swap`; fallback `system-ui, "Noto Sans", Arial, sans-serif` |
| H1 | Inter Semibold, **40–48 px** (móvil 32–36 px) |
| H2 | Inter Semibold, 28–32 px |
| H3 | Inter Semibold, 20–24 px |
| Cuerpo | Inter Regular, 16–18 px, interlineado amplio |
| Etiqueta / eyebrow | Inter Medium, 12–14 px; mayúsculas solo en etiquetas cortas |
| Datos | `font-variant-numeric: tabular-nums` |

Regla: no escribir bloques largos en mayúsculas; jerarquía por peso y tamaño antes que por color.

### Espaciado

Base de 8 px (BB §23). Escala sugerida: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 120.

---

## 4. Logo en la web

| Uso | Especificación |
|---|---|
| Header desktop | Wordmark AG TECH EC; si se usa el lockup TERRA LINK: 148–192 px de ancho |
| Header móvil | Wordmark compacto o isotipo 32–40 px; no comprimir el nombre |
| Mínimos | Isotipo 24 px · lockup 120 px de ancho |
| Zona libre | 0,25 U alrededor (U = altura del isotipo); AG TECH EC: altura de la “A” |
| Favicon | 16, 32, 48 px (isotipo simplificado) · Apple touch 180 px · PWA 192/512 px |
| Archivos | **Solo SVG maestros.** No redibujar ni recomponer con Inter |
| Prohibido en el logo | Añadir “EUDR”, lema o URL; sombras, contornos, rotación, recolor |

**Alerta de fidelidad:** el isotipo dibujado en el brand book AG TECH EC (p. 15) y el del manual Terra Link (p. 7) **no son iguales** (orden de franjas, color y posición de los nodos). Ambos manuales dicen que el vectorial actual es una reconstrucción pendiente de cotejo con el arte original. No se publica un logo hasta tener el SVG maestro aprobado.

---

## 5. Cambios aplicados a H01-WIREFRAME

| Sección | Cambio |
|---|---|
| §1 Reglas globales | H1 40–48 px (antes 48–56); base de espaciado 8 px; fondo principal marfil |
| S01 Header | Logo = wordmark AG TECH EC (`[LOGO AG TECH EC]`); favicon pendiente |
| S02 Hero | Fondo marfil; visual = esquema plano rotulado; H1 marcado como **aprobado** |
| S04 Solución | El flujo se presenta como **Terra Link**; aquí puede aparecer el lockup TERRA LINK |
| S08 | Etiqueta “Ejemplo ilustrativo” obligatoria (coincide con TL p. 20) |
| S09 | Fondo bosque; eyebrow y datos en hoja (contraste 7,0) |
| Footer | © AG TECH EC; línea “Terra Link es la plataforma de trazabilidad de AG TECH EC” |
| §5 Assets | Se añaden: SVG maestros de ambos logos, kit de iconos SVG del brand book, favicons |

---

## 6. Cambios aplicados a H01-COPY

| Clave | Antes | Ahora |
|---|---|---|
| `meta.title` | Trazabilidad de cacao y preparación EUDR · AG TECH EC | Trazabilidad y evidencia para cadenas de cacao · AG TECH EC |
| `hero.title` | Hipótesis | ✅ Aprobado (BB §07) |
| `hero.trustLine` | Diseñado para exportadores, acopiadores, cooperativas y compradores de cacao. | AG TECH EC presenta Terra Link, su plataforma de trazabilidad para la cadena del cacao. |
| `solution.title` | AG TECH EC conecta la información desde el origen hasta la exportación. | Terra Link conecta la información desde el origen hasta la exportación. |
| `solution.eyebrow` (nuevo) | — | Terra Link · Plataforma de AG TECH EC |
| `footer.tagline` | Trazabilidad y evidencia para la cadena del cacao. | AG TECH EC · Tecnología para trazabilidad de cadenas agrícolas. Terra Link es nuestra plataforma de trazabilidad. |
| §1 Voz | — | Se añaden los verbos de marca (registrar, relacionar, revisar, compartir, verificar), la regla de indicar si una capacidad está *activa, en desarrollo o planificada*, y los ejemplos “preferir / evitar” de los manuales |

---

## 7. Conflictos entre manuales, H01 y el repositorio

| # | Conflicto | Detalle | Propuesta |
|---|---|---|---|
| 1 | **Segmentos de S07** | H01: Exportadores · Acopiadores/procesadores · Cooperativas/asociaciones · Compradores. Brand book §08: **Exportador/procesador · Acopiador/cooperativa/asociación · Comprador internacional · Enterprise/multinacional** | ✅ **Aprobado (DEC-11):** se adoptan los 4 del brand book; copy, wireframe y backlog actualizados |
| 2 | **Vista de comprador** | El manual TL (p. 4) propone mostrar una “vista de comprador con alcance, fuentes y permisos” como prueba; el repositorio **no tiene rol ni vista de comprador** | Mantener el copy corregido (el comprador recibe expedientes). Anunciar la vista solo cuando exista, o rotularla “en desarrollo” |
| 3 | **Uso móvil en acopio** | El manual TL propone mostrar “uso móvil” a acopiadores; la app móvil está pendiente de QA físico | No anunciarla en H01 hasta cerrar QA |
| 4 | **Mapa** | TL p. 20 define reglas para mapas; el repositorio no tiene vista de mapa | Sin mapa en la Home; el esquema de S08 lleva la etiqueta “Geometría ilustrativa / no es una parcela real” si dibuja parcelas |
| 5 | **Dashboard fuera de marca** | `apps/web` usa otra paleta, Space Grotesk/DM Mono y textos en inglés (“Welcome back”) | Fuera del alcance de H01; registrar como deuda de marca del producto |
| 6 | **Isotipo distinto en cada manual** | Ver §4 | Bloquea la publicación del logo, no el desarrollo (se usa un placeholder) |
| 7 | **Formulario de demo** | TL p. 17: landing con formulario corto de **ocho campos** como máximo | El formulario de `/demo` (7 campos) cumple |

---

## 8. Pendientes que siguen abiertos

| Pendiente | Responsable (gobernanza BB §34) | Bloquea |
|---|---|---|
| SVG maestros aprobados (wordmark AG TECH EC, lockup e isotipo TERRA LINK) | Marketing | Publicación (no el desarrollo) |
| Cotejo del isotipo con el arte original | Marketing / titular de marca | Publicación |
| Confirmación legal/comercial de la arquitectura AG TECH EC → Terra Link | Legal / Comercial | Publicación |
| Favicon: ¿isotipo Terra Link o monograma AG TECH EC? | Marketing | Sprint 3 |
| Claims aprobados (incluido el aviso EUDR) | Legal / Compliance | Publicación |
| Registro de dominio `agtech.ec` | Comercial / IT | Despliegue |

---

## 9. Metas de funnel (para la especificación de analítica)

El brand book (§33) fija metas iniciales que la analítica de H01 debe poder medir:

- **Inbound a 90 días:** 100 leads, 20 calificados y 10 solicitudes de demo.
- **ABM:** 10–15 cuentas estratégicas, **medidas por separado** de los leads inbound.

Implicación técnica: el evento de lead debe distinguir origen inbound vs ABM (p. ej. `lead_source` + `utm_campaign` reservado para cuentas ABM), y el CRM debe poder etiquetar el estado “calificado”.
