# H01-WIREFRAME — Home AG TECH EC

**Fase:** Marketing Web / Funnel V1
**Documentos padre:** H01 · H01-BACKLOG-DETAIL
**Estado:** Borrador v1.1 — alineado con los manuales de marca (ver H01-BRAND-ALIGNMENT)
**Ruta:** `/`
**Siguiente documento:** H01-COPY

---

## 0. Alcance de este documento

Define **qué aparece, en qué orden, con qué jerarquía y cómo se comporta** cada sección de la Home, en desktop y móvil.

No define: copy final (→ H01-COPY), estilo visual/branding (→ design tokens en T002), ni implementación (→ especificación técnica).

Los textos que aparecen aquí son **provisionales** y sirven para dimensionar espacio. Se marcan con `[ ]` los slots que H01-COPY debe completar.

**Leyenda ASCII**

```
[ Botón primario ]   ( Botón secundario )   → enlace de texto
[IMG] imagen/ilustración   [ICO] icono   ▣ tarjeta   ◉ tab activo   ○ tab inactivo
```

---

## 1. Reglas globales de layout

| Parámetro | Valor |
|---|---|
| Breakpoints | `sm` 360–767 · `md` 768–1023 · `lg` 1024–1439 · `xl` ≥1440 |
| Contenedor | máx. 1200 px, centrado; gutter 16 px (sm), 24 px (md), 32 px (lg+) |
| Grid | 4 col (sm) · 8 col (md) · 12 col (lg+) |
| Ritmo vertical entre secciones | 64 px (sm) · 96 px (md) · 120 px (lg+) — múltiplos de la base de 8 px |
| Paleta y tipografía | Tokens de H01-BRAND-ALIGNMENT §3 · Inter · fondo principal marfil `#F5F2E9` |
| Fondo de secciones | alternancia marfil / blanco; S09 y footer en bosque `#173D35`; S12 en operación `#2B6650` o bosque |
| Ancho de lectura | párrafos ≤ 68 caracteres |
| Jerarquía | 1 `h1` (hero) · 1 `h2` por sección · `h3` en tarjetas/pasos |
| Botones por pantalla | máx. 1 primario visible por viewport (salvo header) |
| Movimiento | solo transiciones ≤ 200 ms; nada autoanimado; respeta `prefers-reduced-motion` |

**Anclas de sección** (para enlaces internos y analítica `section`):

| ID | Ancla / `section` | Fondo |
|---|---|---|
| S01 | `header` | blanco, sticky |
| S02 | `hero` | claro |
| S03 | `problema` | neutro |
| S04 | `solucion` | claro |
| S05 | `como-funciona` | neutro |
| S06 | `capacidades` | claro |
| S07 | `soluciones` | neutro |
| S08 | `trazabilidad` | claro |
| S09 | `eudr` | acento oscuro |
| S10 | `integraciones` | claro |
| S11 | `recursos` | neutro |
| S12 | `final_cta` | acento |
| — | `footer` | oscuro |

---

## 2. Vista completa de la página (desktop)

```
┌──────────────────────────────────────────────────────────────┐
│ S01 HEADER (sticky)                                          │
├──────────────────────────────────────────────────────────────┤
│ S02 HERO — propuesta de valor + 2 CTAs + visual        ~90vh │
├──────────────────────────────────────────────────────────────┤
│ S03 PROBLEMA — 4 tarjetas de dolor                           │
├──────────────────────────────────────────────────────────────┤
│ S04 SOLUCIÓN — frase puente + flujo horizontal de 7 pasos    │
├──────────────────────────────────────────────────────────────┤
│ S05 CÓMO FUNCIONA — 4 etapas numeradas + CTA plataforma      │
├──────────────────────────────────────────────────────────────┤
│ S06 CAPACIDADES — grid 3×2                                   │
├──────────────────────────────────────────────────────────────┤
│ S07 POR ORGANIZACIÓN — tabs × 4 segmentos                    │
├──────────────────────────────────────────────────────────────┤
│ S08 TRAZABILIDAD E2E — diagrama + toggle Backward/Forward    │
├──────────────────────────────────────────────────────────────┤
│ S09 EUDR / RIESGO / EVIDENCIA — 3 bloques + CTA + aviso      │
├──────────────────────────────────────────────────────────────┤
│ S10 INTEGRACIONES — texto + 3 capacidades + CTA              │
├──────────────────────────────────────────────────────────────┤
│ S11 RECURSOS — 2 tarjetas descargables                       │
├──────────────────────────────────────────────────────────────┤
│ S12 CONVERSIÓN FINAL — pregunta + 2 CTAs                     │
├──────────────────────────────────────────────────────────────┤
│ FOOTER                                                       │
└──────────────────────────────────────────────────────────────┘
```

**Lógica narrativa:** S02 promete → S03 duele → S04–S05 resuelve → S06 detalla → S07 personaliza → S08 demuestra → S09 conecta con la urgencia regulatoria → S10 tranquiliza a IT → S11 captura a quien no está listo → S12 convierte.

**Puntos de conversión a lo largo del scroll:** S01 (siempre), S02, S05, S07, S09, S11, S12. Nunca hay más de ~1,5 pantallas sin un CTA alcanzable.

---

## 3. Secciones

### S01 — Header · `T018`

**Desktop (lg+)**
```
┌──────────────────────────────────────────────────────────────────┐
│ [WORDMARK AG TECH EC] Plataforma Soluciones▾ EUDR Recursos▾      │
│                     Nosotros  Contacto           [ Solicitar demo ]│
└──────────────────────────────────────────────────────────────────┘
 alto 72 px · sticky · sombra suave al hacer scroll > 8 px
```

**Logo:** wordmark corporativo AG TECH EC (SVG maestro), enlaza a `/`. El lockup TERRA LINK no va en el header.

**Desplegables (lg+)**
- `Soluciones▾` → Exportadores y procesadores · Acopio y cooperativas · Compradores internacionales · Empresas multinacionales
- `Recursos▾` → Checklist de preparación EUDR · Guía práctica de trazabilidad · Ver todos los recursos

Apertura por clic y por teclado (Enter/Espacio/↓), cierre con Esc o clic fuera. No se abren solo con hover.

**Móvil (sm/md)**
```
┌──────────────────────────────┐
│ [LOGO]        [Demo]  [≡]    │   alto 60 px
└──────────────────────────────┘

Menú abierto (pantalla completa):
┌──────────────────────────────┐
│ [LOGO]                  [✕]  │
│ Plataforma                   │
│ Soluciones               +   │  ← acordeón
│ EUDR                         │
│ Recursos                 +   │  ← acordeón
│ Nosotros                     │
│ Contacto                     │
│ ──────────────────────────── │
│ [   Solicitar demo        ]  │
│ ( Evaluar mi trazabilidad )  │
└──────────────────────────────┘
```

| Elemento | `cta_id` | Evento | Destino |
|---|---|---|---|
| Solicitar demo | `header_demo` | `DEMO_CTA_CLICKED` | `/demo` |
| Evaluar mi trazabilidad (solo menú móvil) | `header_diagnosis` | `DIAGNOSIS_CTA_CLICKED` | `/diagnostico` |
| Enlaces de navegación | `nav_{slug}` | `CTA_CLICKED` | ruta correspondiente |

---

### S02 — Hero · `T005`, `T006`

**Desktop**
```
┌──────────────────────────────────────────────────────────────┐
│  EYEBROW: [Trazabilidad para cacao · Ecuador]                │
│                                                  ┌─────────┐ │
│  H1 (2–3 líneas, 40–48 px) ✅ aprobado           │         │ │
│  Trazabilidad y evidencia para cadenas           │  [IMG]  │ │
│  de cacao preparadas para nuevos mercados.       │ mini-   │ │
│                                                  │ diagrama│ │
│  Subtítulo (≤ 2 líneas)                          │ origen→ │ │
│  Organice productores, parcelas, entregas,       │ lote    │ │
│  lotes, geolocalización, evidencia y riesgo      │         │ │
│  en una sola plataforma de extremo a extremo.    └─────────┘ │
│                                                              │
│  [ Solicitar una demostración ]  ( Evaluar mi trazabilidad ) │
│                                                              │
│  Línea de marca: [AG TECH EC presenta Terra Link,            │
│  su plataforma de trazabilidad…]                             │
└──────────────────────────────────────────────────────────────┘
 columnas 7/5 · texto alineado a la izquierda
```

**Móvil**
```
┌──────────────────────────────┐
│ EYEBROW                      │
│ H1 (32–36 px)                │
│ Subtítulo                    │
│ [ Solicitar una demostración]│  ← ancho completo
│ ( Evaluar mi trazabilidad   )│  ← ancho completo
│ Línea de confianza           │
│ [IMG] (debajo, altura ≤ 240) │
└──────────────────────────────┘
```

**Reglas**
- H1, subtítulo y ambos CTAs visibles sin scroll en 1366×768 y 390×844.
- Visual: SVG estático que anticipa el flujo de S04 (3–4 nodos), no fotografía genérica ni captura de pantalla falsa. Prioridad de carga (`priority`).
- Línea de confianza: sin logos de clientes, cifras ni sellos mientras no sean verificables. Si existen, se sustituye por `[logos de clientes con autorización]`.

| Elemento | `cta_id` | Evento | Destino |
|---|---|---|---|
| Solicitar una demostración | `hero_demo` | `DEMO_CTA_CLICKED` | `/demo` |
| Evaluar mi trazabilidad | `hero_diagnosis` | `DIAGNOSIS_CTA_CLICKED` | `/diagnostico` |

---

### S03 — Problema · `T007`

**Desktop**
```
┌──────────────────────────────────────────────────────────────┐
│ H2 [¿Su información de origen está lista cuando la piden?]   │
│ Intro [1 línea]                                              │
│                                                              │
│ ▣ [ICO]              ▣ [ICO]          ▣ [ICO]       ▣ [ICO]  │
│ Datos                Origen difícil   Evidencia     Prepara- │
│ fragmentados         de reconstruir   dispersa      ción re- │
│ [1–2 líneas]         [1–2 líneas]     [1–2 líneas]  gulatoria│
│ → Cómo lo resolvemos → …             → …           compleja │
│                                                     → …      │
└──────────────────────────────────────────────────────────────┘
 grid 4 col (lg) · 2×2 (md) · 1 col (sm)
```

**Reglas**
- Tono de diagnóstico, no alarmista. Sin estadísticas no verificadas.
- Cada tarjeta enlaza por ancla a su capacidad en S06 (`#cap-trazabilidad`, `#cap-geolocalizacion`, `#cap-documentos`, `#cap-riesgo`).
- Enlace “Cómo lo resolvemos”: `cta_id = problem_{id}` · evento `CTA_CLICKED`.

---

### S04 — Solución · `T008`, `T014`

**Desktop**
```
┌──────────────────────────────────────────────────────────────┐
│   [LOCKUP TERRA LINK] · Plataforma de AG TECH EC  (eyebrow)  │
│          H2 (centrado)                                       │
│   Terra Link conecta la información desde el origen          │
│                hasta la exportación.                         │
│          [1–2 líneas de soporte]                             │
│                                                              │
│ (Productor)→(Parcela)→(Entrega)→(Procesamiento)→(Lote)       │
│                                   →(Evidencia/Riesgo)→(Exportación)│
│  cada nodo: [ICO] + etiqueta (1–2 palabras)                  │
└──────────────────────────────────────────────────────────────┘
```

**Móvil:** flujo vertical (nodos apilados con conector ↓), sin scroll horizontal.

**Reglas**
- Primera mención de **Terra Link** en la página; el lockup puede aparecer aquí, separado del wordmark AG TECH EC (no fusionar).
- Sin interacción; es una vista conceptual. La interacción se reserva para S08 (evitar duplicar).
- Nodo “Evidencia/Riesgo” diferenciado visualmente (capa transversal, no un paso físico).
- Bloqueante: cada nodo debe validarse contra el modelo Terra Link (T014) antes de publicar.

---

### S05 — Cómo funciona · `T009`

**Desktop**
```
┌──────────────────────────────────────────────────────────────┐
│ H2 [Cómo funciona]                                           │
│                                                              │
│  01 ───────────── 02 ───────────── 03 ───────────── 04       │
│  Organice el      Registre la      Construya        Evalúe y │
│  origen           operación        evidencia        prepare  │
│  Productores,     Entregas,        Documentos,      Riesgo,  │
│  organizaciones,  recepción,       geolocalización, mitiga-  │
│  proveedores,     procesamiento,   verificaciones,  ción,    │
│  parcelas         inventario,      trazabilidad     debida   │
│                   lotes                             diligencia│
│                                                              │
│                    → Explorar plataforma                     │
└──────────────────────────────────────────────────────────────┘
 línea de tiempo horizontal (lg) · vertical numerada (sm/md)
```

| Elemento | `cta_id` | Evento | Destino |
|---|---|---|---|
| Explorar plataforma | `how_platform` | `PLATFORM_EXPLORED` | `/plataforma` |

Estructura semántica: `<ol>` con 4 `<li>`; el número es decorativo (`aria-hidden`).

---

### S06 — Capacidades · `T010`

**Desktop**
```
┌──────────────────────────────────────────────────────────────┐
│ H2 [Capacidades principales]                                 │
│                                                              │
│ ▣ [ICO] Trazabilidad   ▣ [ICO] Geolocalización ▣ [ICO] Gestión│
│   de extremo a extremo   y parcelas              de lotes    │
│   [2 líneas]             [2 líneas]              [2 líneas]  │
│   → Ver más              → Ver más               → Ver más   │
│                                                              │
│ ▣ [ICO] Documentos     ▣ [ICO] Evaluación      ▣ [ICO] Debida│
│   y evidencia            de riesgo               diligencia  │
│   [2 líneas]             [2 líneas]              [2 líneas]  │
│   → Ver más              → Ver más               → Ver más   │
└──────────────────────────────────────────────────────────────┘
 grid 3×2 (lg) · 2×3 (md) · 1 col (sm)
```

**Reglas**
- Componente `Card` reutilizable con `title`, `description`, `icon`, `href`, `analyticsEvent`.
- Toda la tarjeta es clicable (un único `<a>`, sin enlaces anidados).
- Cada tarjeta lleva un `id` (`cap-…`) para las anclas de S03.
- `href` provisional: `/plataforma#{id}` hasta que existan páginas por capacidad.
- `cta_id = capability_{id}` · evento `CTA_CLICKED`.

---

### S07 — Por tipo de organización · `T011`, `T012`

**Desktop**
```
┌──────────────────────────────────────────────────────────────┐
│ H2 [Una plataforma, adaptada a su papel en la cadena]        │
│                                                              │
│  ◉ Exportadores y procesadores  ○ Acopio y cooperativas      │
│  ○ Compradores internacionales  ○ Empresas multinacionales   │
│ ┌────────────────────────────────────────────────────────┐   │
│ │ H3 [Pitch del segmento, 1 línea]          ┌──────────┐ │   │
│ │ ✓ [beneficio 1]                           │  [IMG]   │ │   │
│ │ ✓ [beneficio 2]                           │ visual   │ │   │
│ │ ✓ [beneficio 3]                           │ segmento │ │   │
│ │ [ Ver solución para exportadores ]        └──────────┘ │   │
│ └────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

**Móvil:** acordeón de 4 ítems; el primero (Exportadores) abierto por defecto. Sin JS: los 4 paneles visibles en lista.

**Reglas**
- Patrón WAI-ARIA Tabs: `role="tablist"`, flechas ←/→ entre tabs, Tab entra al panel.
- Segmento por defecto: Exportadores. Futuro: preselección por `?segmento=` o UTM `utm_content`.
- El CTA del panel es primario (es la única acción de la sección).

| Elemento | `cta_id` | Evento | Destino |
|---|---|---|---|
| Selección de tab | `segment_tab_{id}` | `SOLUTION_SELECTED` (+ `segment_id`) | — |
| CTA del panel | `segment_cta_{id}` | `CTA_CLICKED` (+ `segment_id`) | `/soluciones/{id}` |

`{id}` ∈ `exportadores` · `cooperativas` · `compradores` · `enterprise` (DEC-11: segmentos del brand book)

---

### S08 — Trazabilidad E2E · `T013`

**Desktop**
```
┌──────────────────────────────────────────────────────────────┐
│ H2 [Reconstruya la cadena en ambas direcciones]              │
│ [1 línea de soporte]                                         │
│                                                              │
│        [ ◉ Backward  |  ○ Forward ]   ← toggle segmentado    │
│                                                              │
│ PRODUCTOR ─ PARCELA ─ ENTREGA ─ PROCESAMIENTO ─ LOTE ─ EXPORTACIÓN │
│     ◄━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  (resaltado)│
│                                                              │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Backward: desde un lote exportado, identifique entregas, │ │
│ │ parcelas y productores de origen.                        │ │
│ │ Ejemplo: [Lote EXP-0142 → 3 entregas → 2 parcelas →      │ │
│ │ 2 productores]  ← datos ficticios, rotulados como tal    │ │
│ └──────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

**Estados**

| Estado | Resaltado | Texto |
|---|---|---|
| Backward (por defecto) | Exportación → Productor | “Desde el lote hasta el origen” |
| Forward | Productor → Exportación | “Desde el productor hasta cada lote y envío” |

**Móvil:** diagrama vertical; toggle encima, ancho completo.

**Reglas**
- Alternativa accesible: `<ol>` con los 6 pasos + texto del estado activo (`aria-live="polite"`).
- Ejemplo con datos ficticios y etiqueta visible “Ejemplo ilustrativo”.
- Toggle: `EUDR_CONTENT_EXPLORED` no aplica; usar `CTA_CLICKED` con `cta_id = trace_toggle_{backward|forward}`.

---

### S09 — EUDR, riesgo y evidencia · `T015`, `T040`

**Desktop (fondo bosque `#173D35`; eyebrow y datos en hoja `#B4CF8B`)**
```
┌──────────────────────────────────────────────────────────────┐
│ EYEBROW [Preparación EUDR]                                   │
│ H2 [Organice la información que exige la debida diligencia]  │
│ [1–2 líneas de contexto, sin fechas ni plazos no verificados]│
│                                                              │
│ ▣ [ICO] Geolocalización  ▣ [ICO] Evidencia y   ▣ [ICO] Riesgo /│
│   [2–3 líneas]             documentación         debida      │
│                            [2–3 líneas]          diligencia  │
│                                                  [2–3 líneas]│
│                                                              │
│              [ Evaluar mi preparación ]                      │
│                                                              │
│ ⓘ AG TECH EC ayuda a organizar la información necesaria      │
│   para procesos de debida diligencia. No sustituye la        │
│   evaluación del operador ni constituye una certificación.   │
└──────────────────────────────────────────────────────────────┘
 grid 3 col (lg) · 1 col (sm/md)
```

**Reglas**
- El aviso de alcance es obligatorio y visible (no en tooltip, no en letra < 14 px).
- Los bloques son informativos; clic en un bloque → enlace a `/eudr#{id}`.
- Revisión de claims (T040) bloquea la publicación.

| Elemento | `cta_id` | Evento | Destino |
|---|---|---|---|
| Bloque | `eudr_{geolocalizacion\|evidencia\|riesgo}` | `EUDR_CONTENT_EXPLORED` | `/eudr#{id}` |
| Evaluar mi preparación | `eudr_diagnosis` | `DIAGNOSIS_CTA_CLICKED` | `/diagnostico` |

---

### S10 — Integraciones · `T016` · P1

**Desktop**
```
┌──────────────────────────────────────────────────────────────┐
│ H2 [Conecte la trazabilidad con sus sistemas]   ┌──────────┐ │
│ [2 líneas]                                      │  [IMG]   │ │
│ • [API]                                         │ esquema  │ │
│ • [Exportación de datos]                        │ genérico │ │
│ • [Interoperabilidad]                           │ sin logos│ │
│ → Conocer integraciones                         └──────────┘ │
└──────────────────────────────────────────────────────────────┘
 columnas 7/5 · sección compacta (más corta que el resto)
```

**Reglas:** solo capacidades verificables hoy (DEC-07). Sin logos de terceros. Si una capacidad es roadmap, se omite (no “próximamente”).

| Elemento | `cta_id` | Evento | Destino |
|---|---|---|---|
| Conocer integraciones | `integrations_cta` | `INTEGRATION_CTA_CLICKED` | `/integraciones` |

---

### S11 — Recursos · `T017`

**Desktop**
```
┌──────────────────────────────────────────────────────────────┐
│ H2 [Recursos para empezar]                                   │
│                                                              │
│ ▣ [IMG portada]                  ▣ [IMG portada]             │
│   ETIQUETA: Checklist              ETIQUETA: Guía            │
│   Checklist de preparación EUDR    Guía práctica de          │
│   [2 líneas]                       trazabilidad              │
│   [ Descargar checklist ]          [2 líneas]                │
│                                    [ Descargar guía ]        │
│                                                              │
│                  → Ver todos los recursos                    │
└──────────────────────────────────────────────────────────────┘
 grid 2 col (md+) · 1 col (sm)
```

**Reglas**
- Los botones llevan a la landing del recurso (no descarga directa; la captura ocurre en WF-01).
- UTMs persistidos se añaden al destino (T026).

| Elemento | `cta_id` | Evento | Destino |
|---|---|---|---|
| Checklist EUDR | `resource_checklist_eudr` | `RESOURCE_SELECTED` (+ `resource_id`) | `/recursos/checklist-eudr` |
| Guía trazabilidad | `resource_guia_trazabilidad` | `RESOURCE_SELECTED` (+ `resource_id`) | `/recursos/guia-trazabilidad` |
| Ver todos | `resources_all` | `CTA_CLICKED` | `/recursos` |

---

### S12 — Conversión final · `T019`

**Desktop (fondo acento)**
```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│        H2 (centrado)                                         │
│   ¿Quiere conocer el estado actual de la trazabilidad        │
│               de su operación?                               │
│        [1 línea: qué obtiene con el diagnóstico]             │
│                                                              │
│   [ Evaluar mi trazabilidad ]  ( Solicitar una demostración )│
│                                                              │
│        [microcopy: sin compromiso · ~X minutos]              │
└──────────────────────────────────────────────────────────────┘
```

**Móvil:** botones apilados a ancho completo, diagnóstico arriba.

**Reglas:** aquí el diagnóstico es el primario (inverso al hero), para capturar a quien recorrió toda la página pero no está listo para una demo. El microcopy de duración solo si se mide realmente.

| Elemento | `cta_id` | Evento | Destino |
|---|---|---|---|
| Evaluar mi trazabilidad | `final_cta_diagnosis` | `DIAGNOSIS_CTA_CLICKED` | `/diagnostico` |
| Solicitar una demostración | `final_cta_demo` | `DEMO_CTA_CLICKED` | `/demo` |

---

### Footer global · `T035`

```
┌──────────────────────────────────────────────────────────────┐
│ [WORDMARK AG TECH EC]  Plataforma     Soluciones   Recursos  │
│ [1 línea descriptiva]  Cómo funciona  Exportadores Checklist │
│                        Capacidades    Acopiadores  Guía      │
│ [Contacto: email]      Integraciones  Cooperativas Todos     │
│ [Ciudad, Ecuador]                     Compradores            │
│                                                              │
│ ──────────────────────────────────────────────────────────── │
│ Terra Link es la plataforma de trazabilidad de AG TECH EC.   │
│ © 2026 AG TECH EC · Privacidad · Cookies · Preferencias de   │
│ cookies · [redes sociales verificadas]                       │
└──────────────────────────────────────────────────────────────┘
 4 col (lg) · 2 col (md) · acordeón o lista (sm)
```

“Preferencias de cookies” reabre el banner de consentimiento (NFR06).

---

### Banner de consentimiento · `NFR06`

```
┌──────────────────────────────────────────────────────────────┐
│ Usamos cookies necesarias y, con su permiso, de analítica.   │
│ → Más información                                            │
│ ( Configurar )   ( Rechazar )   [ Aceptar ]                  │
└──────────────────────────────────────────────────────────────┘
 fijo abajo · no bloquea el hero · “Rechazar” con el mismo peso visual que “Aceptar”
```

---

## 4. Registro completo de `cta_id`

| `cta_id` | Sección | Evento específico | Destino |
|---|---|---|---|
| `header_demo` | header | `DEMO_CTA_CLICKED` | `/demo` |
| `header_diagnosis` | header (móvil) | `DIAGNOSIS_CTA_CLICKED` | `/diagnostico` |
| `nav_{slug}` | header | — | varios |
| `hero_demo` | hero | `DEMO_CTA_CLICKED` | `/demo` |
| `hero_diagnosis` | hero | `DIAGNOSIS_CTA_CLICKED` | `/diagnostico` |
| `problem_{id}` | problema | — | ancla S06 |
| `how_platform` | como-funciona | `PLATFORM_EXPLORED` | `/plataforma` |
| `capability_{id}` | capacidades | — | `/plataforma#{id}` |
| `segment_tab_{id}` | soluciones | `SOLUTION_SELECTED` | — |
| `segment_cta_{id}` | soluciones | — | `/soluciones/{id}` |
| `trace_toggle_{dir}` | trazabilidad | — | — |
| `eudr_{id}` | eudr | `EUDR_CONTENT_EXPLORED` | `/eudr#{id}` |
| `eudr_diagnosis` | eudr | `DIAGNOSIS_CTA_CLICKED` | `/diagnostico` |
| `integrations_cta` | integraciones | `INTEGRATION_CTA_CLICKED` | `/integraciones` |
| `resource_{id}` | recursos | `RESOURCE_SELECTED` | `/recursos/{id}` |
| `resources_all` | recursos | — | `/recursos` |
| `final_cta_diagnosis` | final_cta | `DIAGNOSIS_CTA_CLICKED` | `/diagnostico` |
| `final_cta_demo` | final_cta | `DEMO_CTA_CLICKED` | `/demo` |

Todos los clics emiten además `CTA_CLICKED`. `HOME_VIEWED` se emite una vez al cargar.

---

## 5. Inventario de assets necesarios

| Asset | Sección | Tipo | Responsable | Bloquea |
|---|---|---|---|---|
| Wordmark AG TECH EC (SVG maestro) | header, footer | SVG | Marketing | S1 (placeholder) / publicación |
| Lockup e isotipo TERRA LINK (SVG maestros, cotejados) | S04, visuales | SVG | Marketing | S1 (placeholder) / publicación |
| Favicons 16/32/48, Apple 180, PWA 192/512 | global | PNG/ICO/SVG | Marketing | S3 |
| Mini-diagrama hero | S02 | SVG | Diseño | S1 |
| Set de iconos del kit de marca (24 × 24, trazo 1,75–2 px) | S03, S04, S06, S09 | SVG | Marketing (kit del brand book) | S1 |
| 4 visuales por segmento | S07 | SVG/ilustración | Diseño | S2 |
| Diagrama E2E interactivo | S08 | SVG + estados | Diseño + dev | S2 |
| Esquema genérico de integración | S10 | SVG | Diseño | S3 |
| 2 portadas de recursos | S11 | PNG/WebP | Contenido | S2 |
| Imagen Open Graph 1200×630 | SEO | PNG | Diseño | S3 |

**Regla:** no usar fotos de stock de productores, fincas ni capturas de producto simuladas. Si se usan fotos reales, deben tener autorización.

---

## 6. Contenido pendiente para H01-COPY

| Slot | Sección | Restricción |
|---|---|---|
| Eyebrow, H1, subtítulo, línea de confianza | S02 | H1 ≤ 12 palabras; subtítulo ≤ 30 |
| H2 + intro + 4 descripciones | S03 | ≤ 25 palabras por tarjeta |
| Línea de soporte + 7 etiquetas de nodo | S04 | etiquetas ≤ 2 palabras |
| 4 descripciones de etapa | S05 | ≤ 15 palabras |
| 6 descripciones de capacidad | S06 | ≤ 25 palabras |
| 4 pitches + 12 beneficios + 4 CTAs | S07 | beneficios ≤ 10 palabras |
| Textos Backward/Forward + ejemplo | S08 | ≤ 25 palabras por estado |
| H2, contexto, 3 bloques, aviso legal final | S09 | revisión T040 obligatoria |
| H2, texto, 3 capacidades | S10 | solo verificables |
| 2 títulos + descripciones de recursos | S11 | ≤ 20 palabras |
| Línea de soporte + microcopy | S12 | sin cifras no medidas |
| Meta title / description | SEO | 60 / 155 caracteres |

---

## 7. Criterios de validación del wireframe

El wireframe se aprueba cuando:

1. Producto confirma que S04 y S08 corresponden al modelo real de Terra Link (T014).
2. Comercial valida los 4 segmentos de S07 y su orden.
3. Se confirman los destinos placeholder (DEC-05) y la existencia de `/demo` y `/diagnostico` (DEC-04).
4. Se acepta el registro de `cta_id` como contrato de analítica.
5. Se valida el inventario de assets y su responsable.

---

## 8. Cambios respecto a H01-BACKLOG-DETAIL

| Cambio | Motivo |
|---|---|
| S04 sin interacción; toda la interacción del flujo se concentra en S08 | Evita duplicar el mismo diagrama dos veces |
| “Evaluar mi trazabilidad” añadido al menú móvil | En móvil el hero desaparece rápido; mantiene ambas intenciones accesibles |
| S12 invierte la prioridad (diagnóstico primario) | Captura a usuarios que leyeron todo pero aún no piden demo |
| Toggle de S08 registrado como `CTA_CLICKED` y no `EUDR_CONTENT_EXPLORED` | La trazabilidad no es exclusiva de EUDR; mantiene limpia la señal EUDR |
| Desplegables en Soluciones y Recursos | Distribuye tráfico a páginas de solución desde cualquier punto |
