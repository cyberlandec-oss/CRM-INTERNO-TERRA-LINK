# MKT-15 · Cookies y seguimiento web del lead

**Estado:** implementado el 18-10-2026 en `apps/marketing` y `apps/crm` · **Depende de:** MKT-00 §5 y §8, MKT-02 (UTM y eventos), MKT-04 §1 (topes de engagement), MKT-08 (dashboards), MKT-14 (CRM).

## Resumen

El banner de cookies ya está en todas las páginas. Con el permiso de analítica, el sitio usa una cookie propia (`agrodevec_vid`) para registrar qué páginas visita cada persona. Antes del formulario el visitante es anónimo. Cuando confirma un formulario, su recorrido previo se une a su ficha en el CRM. Desde ese momento, cada visita alimenta las señales del plan: interés en producto, vuelta al sitio, lectura de contenido y avisos al comercial.

| Antes (sin MKT-15) | Ahora |
|---|---|
| El origen (UTM) se guardaba solo durante la sesión: una persona que llegaba por LinkedIn y volvía días después por Google quedaba como «directo» | El primer toque real se guarda en el visitante y completa la atribución del contacto si el formulario llegó sin UTM |
| El CRM no sabía qué miró la persona antes del formulario | La ficha muestra las sesiones, las páginas, los días hasta convertir, lo que más vio y lo que leyó |
| Solo 4 eventos del sitio llegaban al CRM | Todas las páginas se clasifican (producto, contenido, conversión, institucional) con reglas editables |
| El comercial no sabía si un lead volvía al sitio | Avisos «Está en el sitio ahora» e «Interés alto en el sitio» |
| Sin medición propia del sitio | Dashboard «Sitio y contenido»: visitante → lead, recorrido, canales, páginas de entrada, contenido que asiste la conversión y aceptación de cookies |

## 1. Consentimiento (requisito previo)

| Situación | Qué hace el sitio |
|---|---|
| Sin decisión o rechaza | No crea `agrodevec_vid` ni `agrodevec_cid` y no envía visitas. El lead que llena un formulario entra igual al CRM, sin recorrido web |
| Acepta analítica | Crea `agrodevec_vid` (12 meses desde la última visita) y registra las visitas. Al confirmar un formulario guarda `agrodevec_cid` (180 días) |
| Global Privacy Control activo en el navegador | No registra nada aunque haya aceptado |
| Retira el permiso | Borra `agrodevec_vid` y `agrodevec_cid` y el CRM elimina el visitante y todas sus páginas |
| Cualquier decisión | Se cuenta de forma anónima (todas / rechazo / personalizado / revocado) para el indicador de aceptación |

Se actualizaron el banner (la categoría Analítica explica que las visitas se relacionan con la solicitud), la política de cookies y la de privacidad (finalidad, base legal y plazos). **Pendiente:** revisión legal de los textos.

## 2. Qué se registra

| Evento | Cuándo | Datos |
|---|---|---|
| `page_view` | Cada página | Ruta, título, referencia (solo en la primera página de la sesión), UTM, dispositivo (móvil/escritorio), sesión |
| `page_engaged` | Al salir de la página, si estuvo visible 5 s o más | Segundos visibles y porcentaje de desplazamiento |
| `cta` | Clic en CTA, recurso, WhatsApp, inicio del diagnóstico, pregunta frecuente | Evento y `cta_id` |

No se registran el texto de los formularios, la IP ni el navegador completo. La sesión de visita termina tras 30 minutos sin actividad.

## 3. Unión con el contacto

1. Al enviar un formulario (diagnóstico, demo, contacto o recurso), el sitio adjunta el `agrodevec_vid`.
2. Al confirmar el correo, el CRM une el visitante al contacto: sus páginas pasan a la ficha y se registra **«Recorrido previo en el sitio unido»** con el número de sesiones, las páginas, los días hasta convertir, el canal y lo que más vio.
3. Si el formulario llegó sin UTM pero la primera visita sí los tenía (o venía de un buscador o de LinkedIn), se completa el **primer toque** del contacto.
4. Si vio páginas de producto en los 7 días previos, se registra un `PRODUCT_VIEWED` (+3, con el tope del plan).
5. Una misma persona puede tener varios navegadores (oficina y celular); la ficha los suma.

## 4. Señales para el lead (sin inflar el score)

| Señal | Regla | Puntos | Uso |
|---|---|---|---|
| Visita a página de producto | Tipo «producto» en las reglas | +3 engagement, 1 vez cada 7 días (MKT-04) | Lead Score |
| Volvió al sitio (`SITE_VISIT`) | 1 por día | 0 | Engagement significativo: evita que el lead pase a WF-06 por inactividad y reactiva a quien estaba en re-engagement o inactivo |
| Leyó contenido (`CONTENT_READ`) | Artículo o recurso con 45 s visibles o 60 % de desplazamiento, 1 vez por página | 0 | Interés por tema, visible en la ficha para personalizar el nurturing |
| Interés alto (`HIGH_INTENT_PAGES`) | Páginas de alta intención en 2 días distintos de la misma semana | 0 | Aviso al responsable (máx. 1 cada 14 días). La intención comercial la confirma una persona: no convierte en SQL |
| Está en el sitio ahora | Lead con demo o contacto sin primer contacto que abre una sesión nueva | 0 | Aviso al responsable del handoff (máx. 1 por día) |

Principio del plan: ningún punto sin una decisión que lo justifique. Las visitas solo suman a través de la regla de producto que ya existía.

## 5. Dónde lo ve el equipo

| Lugar | Contenido |
|---|---|
| Ficha del contacto | Tarjeta «Actividad en el sitio»: primera visita, canal y campaña, página de entrada, sesiones y páginas antes del formulario, días hasta convertir, lo que más vio, lo que leyó y las últimas páginas |
| Ficha de demo/handoff | La misma tarjeta, resumida, para preparar la primera llamada |
| Ficha de la cuenta | Actividad web de la cuenta en 30 días: personas activas, sesiones, páginas y lo que más vieron (Account Engagement, MKT-07) |
| Avisos | «Está en el sitio ahora» e «Interés alto en el sitio» |
| Dashboard → Sitio y contenido | Visitantes con consentimiento, visitante → lead, mediana de sesiones y días hasta el formulario, aceptación de cookies, contactos que volvieron, avisos, lecturas, canal de la primera visita, páginas de entrada, contenido que asiste la conversión, blog y recursos (vistas, lecturas, leads) y páginas de producto |
| Exportación LOPDP | Incluye la navegación registrada |

Los números del sitio son una muestra: solo cubren a quienes aceptaron la analítica (MKT-08 §2).

## 6. Configuración (superusuario → Configuración → Sitio web y cookies)

- **Reglas de páginas**, una por línea: `prefijo | grupo | tipo`. Con `/*` al final abarcan las subpáginas, y gana la regla más específica. Hay que actualizarlas cuando cambien las páginas del sitio: el sitio actual tiene `/servicios`, `/soluciones/*`, `/integraciones`, `/recursos`, `/blog`, `/contacto` y `/nosotros`.
- **Páginas de alta intención:** por defecto `/precios`, `/servicios`, `/demo` y `/contacto`.
- **Umbral de lectura:** 45 s o 60 % de desplazamiento.
- **Retención:** páginas de visitantes anónimos, 90 días · visitante anónimo sin visitas, 395 días · páginas de contactos, 365 días. El motor las borra en cada ejecución.
- Activar o desactivar el registro y el aviso «Está en el sitio ahora».

## 7. Técnica

| Pieza | Dónde |
|---|---|
| Sitio | `src/lib/visitor/tracker.ts` (cliente), `src/lib/visitor/server.ts`, `/api/track`, `/api/consent`; los formularios envían la cabecera `x-agrodevec-analytics` para que `agrodevec_cid` solo se guarde con permiso |
| CRM | Tablas `visitors`, `web_events` y `consent_stats` (migración `0002_web_tracking`) y resumen en `contacts.web_*`; motor `src/lib/engine/web.ts`; reglas en `src/lib/web/config.ts`; endpoints firmados `/api/ingest/web`, `/api/ingest/web/forget` y `/api/ingest/consent` |
| Pruebas | `tests/web.test.ts` (clasificación, canal, alta intención). E2E del 18-10-2026: 26 de 26 comprobaciones (aceptar, rechazar, GPC, revocar, unión al contacto, avisos y vistas del CRM) |

## 8. Pendientes

- [ ] Revisión legal de los textos del banner, la política de cookies y la de privacidad.
- [ ] Ajustar las reglas de páginas cuando se publique el contenido definitivo del sitio.
- [ ] Decidir si la categoría «Marketing» del banner se usará (píxeles publicitarios). Hoy no carga nada.
- [ ] Si se agrega GA4/GTM, conectarlo a la misma decisión de consentimiento: ya existe la capa `dataLayer`.

## Medidores de campañas: LinkedIn y Meta (27-12-2026)

La categoría **Marketing** del aviso de cookies ya no está vacía. Con ese permiso, las páginas públicas del sitio y de las landings cargan dos medidores:
- el Insight Tag de LinkedIn (`10368266`);
- el píxel de Meta (`2315244469256443`).

Hay dos conversiones de LinkedIn:
- demostración enviada (`33283402`);
- clic en WhatsApp (`33283410`).

Dónde no se cargan:
- en la plataforma Terra Link y en el CRM;
- en `/confirmar` y `/preferencias`;
- con GPC.

No reciben nombre ni correo.

La política de privacidad pasa a la versión `2026-12-27`. Detalle y pruebas en **MKT-18 §5 y §8**.
