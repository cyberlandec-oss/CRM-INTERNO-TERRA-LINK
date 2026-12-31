# MKT-18 — Landings de campañas pagadas (LinkedIn y Meta)

**Fecha:** 27-12-2026 · **Estado:** v3 (27-12-2026): landing 3 (Demostración), medidores reales de LinkedIn y Meta en landings y sitio público, botón de WhatsApp. Probadas en local, **pendientes de aprobación** del propietario · **App:** `apps/landings`

## 1. Qué son y en qué se diferencian del sitio

| | Sitio (`apps/marketing`) | Landings (`apps/landings`) |
|---|---|---|
| Objetivo | Informar, educar, posicionar (blog, soluciones, recursos) | **Una sola acción**: convertir el clic del anuncio en lead |
| Navegación | Menú, pie con enlaces, blog | Sin menú ni enlaces al sitio (solo las políticas de privacidad y de cookies) |
| Buscadores | Indexado (sitemap, SEO) | **No indexable**: `X-Robots-Tag: noindex` en todo, `robots.txt` bloquea a los buscadores (solo deja leer la vista previa a LinkedIn y Meta), sin sitemap |
| Dónde vive | Dominio principal | Subdominio propio (p. ej. `lp.<dominio>`), app y despliegue separados |
| Enlaces desde el sitio | — | **Ninguno**: solo se llega desde el anuncio |

## 2. Conexión con el CRM (WF-01)

Mismo canal firmado que el sitio (HMAC con `CRM_INGEST_SECRET`) y misma regla: **el lead entra al CRM cuando confirma su correo**.

1. Formulario de 8 campos (MKT-00 §5) en **dos pasos** (nombre, apellido, correo → empresa, cargo, tipo, mercado, trazabilidad) + consentimiento y opt-in.
2. `/api/lead` valida, comprueba el dominio del correo y envía al CRM `/api/ingest/pending` (tipo recurso, `origin: "landing"`).
3. El CRM manda el correo de confirmación con el enlace a **la propia landing** (`LANDINGS_URL/confirmar`), nunca al sitio. El dominio sale de la configuración del CRM, no del formulario.
4. Al confirmar: el CRM crea el contacto (correo verificado, scoring, cuenta, bienvenida, nurturing) y la landing entrega el PDF en la misma página.
5. Atribución: UTM del anuncio + página `lp:/<campaña>` en el primer y último toque. En el CRM se ve en la ficha (fuente, medio, campaña, contenido) y en los dashboards.

**Corrección incluida (afectaba también al sitio):** los UTM de los formularios llegaban serializados como texto y el CRM los descartaba; ningún contacto tenía campaña registrada. El CRM ahora acepta ambos formatos (`lib/engine/touch.ts`, prueba `tests/touch.test.ts`).

## 3. Diseño común (v2, más comercial)

Una sola acción (el formulario) repetida en toda la página. Secciones, en orden:

1. **Barra de urgencia** con la cuenta real hasta la fecha del EUDR. Se calcula en el navegador: grandes y medianas desde el 30-12-2026; micro y pequeñas desde el 30-06-2027.
2. Barra superior fija con el logo y el botón de descarga.
3. Hero:
   - titular con remate en color;
   - **maqueta con las 3 primeras páginas reales del PDF** y el sello «GRATIS»;
   - tres cifras;
   - formulario sobre el pliegue con tres garantías: gratis, descarga al confirmar, sin llamadas de venta.
4. Cinta en movimiento con los temas que cubre.
5. **Lo que está en juego** (fondo oscuro):
   - checklist: las sanciones del art. 25 del Reglamento (UE) 2023/1115, con la fuente citada y presentadas como riesgo del comprador;
   - guía: los 4 errores frecuentes del propio PDF.
6. **Comparación «sin / con»**.
7. **Herramienta interactiva**:
   - checklist: prueba rápida de 8 puntos;
   - guía: reconstrucción animada de un embarque con el ejemplo ilustrativo del PDF.
8. **Qué recibe**, con las páginas interiores del PDF.
9. Cifras.
10. 3 pasos y preguntas frecuentes.
11. Cierre.
12. Pie con privacidad, cookies y «Preferencias de cookies».
13. Botón fijo en celular.
14. Aparición suave al desplazarse; se desactiva con «movimiento reducido».

**Reglas de contenido:** tono directo, pero solo con afirmaciones verificables. Sin testimonios, logos de clientes ni cifras de impacto. Todo lo que aparece sale del PDF o del reglamento citado.

Las portadas se generan del PDF con `pdftoppm -r 96` en `apps/landings/public/portadas/`.

## 4. Landings

### 4.1 Checklist EUDR (`/checklist-eudr`, `in_eudr_checklist_2027q1`)

Variantes del titular según la red:

| Red | Titular |
|---|---|
| LinkedIn | «Su comprador europeo le va a pedir pruebas. ¿Las tiene hoy?» |
| Meta | «32 preguntas para saber si su cacao puede entrar a Europa» |
| General | «Sin pruebas de origen, su cacao no entra a Europa.» |

### 4.2 Guía práctica de trazabilidad (`/guia-trazabilidad`, `in_trazabilidad_guia_2027q1`)

Variantes del titular según la red:

| Red | Titular |
|---|---|
| LinkedIn | «¿Puede reconstruir un embarque hasta sus parcelas en menos de un día?» |
| Meta | «Del saco de cacao al contenedor, sin perder el origen» |
| General | «Una sola entrega sin parcela compromete todo el lote.» (regla de la guía) |

Contenido tomado de la guía: 6 eslabones, errores frecuentes, 6 buenas prácticas de geolocalización, ejemplo de balance de masa (EXP-0142 → L-0418 → 3 entregas → 2 parcelas, marcado como ilustrativo) y el plan de 90 días.

### 4.3 Demostración de Terra Link (`/demo-terra-link`, `in_demo_2027q1`)

Para retargeting de quien ya descargó un recurso o visitó el sitio, y para prospección.

- El formulario pide una **demostración guiada de 30 minutos** (tipo `demo` en el CRM), con un campo opcional «¿Qué le gustaría revisar?».
- Al confirmar el correo, el CRM registra `FORM_SUBMITTED` y `DEMO_REQUESTED` y pasa a WF-04.
- La página de confirmación invita a completar la evaluación de trazabilidad antes de la reunión.
- Maqueta del producto con el ejemplo de la guía, marcada como «Imagen ilustrativa · datos de ejemplo».
- Selector por tipo de organización con el contenido de las soluciones del sitio.
- «Por qué ahora» con las fechas del EUDR y el art. 25.

Variantes del titular según la red:

| Red | Titular |
|---|---|
| LinkedIn | «Su comprador pide el origen. Muéstreselo en minutos.» |
| Meta | «Toda su trazabilidad del cacao, en una sola plataforma» |
| General | «Del embarque a la parcela, en minutos y no en días.» |

### 4.5 Video de la demostración guiada (`/demostracion-en-video`, 30-12-2026; ajustado 31-12-2026)
**El video se entrega solo después de verificar el correo** (decisión del propietario, 31-12-2026):
1. Landing `/demo-terra-link`: al enviar el formulario se ve únicamente «Revise su correo» (con reenvío); no hay
   redirección ni video antes de confirmar.
2. Al abrir el enlace, `/confirmar` registra la solicitud en el CRM (contacto verificado, WF-04, cola de demos
   «Solicitada») y abre automáticamente `/demostracion-en-video?confirmado=1`, que muestra «Correo confirmado: su
   solicitud está registrada» sobre el video.
3. Sitio `/demo`: la confirmación (`/confirmar`, tipo demo) incrusta el mismo video con sus capítulos
   (`apps/marketing/src/content/marketing/video-demo.ts`, copia de la de landings) y la CSP del sitio abre solo
   `frame-src https://www.youtube-nocookie.com`.
4. Correo D1 «Recibimos su solicitud de demostración»: segundo botón «Ver la demostración en video»
   (`https://youtu.be/S3mCETgfcWo`, con registro de clic del CRM).
El flujo de prueba de 5 días (diagnóstico y autoservicio) **no cambia**.
- Mismo diseño de las landings: cabecera, hero oscuro, tarjetas, cierre y pie; reproductor 16:9 con capítulos
  que saltan al minuto de cada rol (`src/campanas/video-demo.ts`), ventajas y CTA a la evaluación previa.
- Video publicado en YouTube (`S3mCETgfcWo`, 48:14); `NEXT_PUBLIC_VIDEO_DEMO_URL` permite reemplazarlo.
- WhatsApp desde esta página: mensaje propio con `Ref: LP-VIDEO`.
- Pruebas (local, 31-12-2026, buzón Mailpit): landing demo → sin video antes de confirmar, sin contacto en el CRM
  antes de confirmar, tras confirmar `/demostracion-en-video` con video; sitio `/demo` → video en la confirmación;
  ambos con contacto verificado, WF-04 y `demo:SOLICITADA`; correo D1 con el enlace al video (redirección 302 a
  YouTube); landing checklist sin cambios (PDF automático, WF-02). `tsc` de landings, sitio y CRM verde; CRM 81/81.

### 4.4 URLs para los anuncios (MKT-02 §2)

`https://lp.<dominio>/<slug>?utm_source={linkedin|facebook|instagram}&utm_medium=pagado&utm_campaign=<campaña>&utm_content={formato}_{variante}`

## 5. Aviso de cookies y píxeles

**Aviso de cookies.** Es el mismo del sitio (MKT-15):
- misma clave `agrodevec.consent.v1`, mismos textos y botones;
- «Rechazar» tiene el mismo peso visual que «Aceptar»;
- la decisión se cuenta de forma anónima en el CRM (`/api/consent` → `/api/ingest/consent`);
- se reabre desde «Preferencias de cookies» en el pie.

Las landings no tienen analítica propia, así que la única categoría opcional es **Marketing**.

**Medidores** (`lib/pixels.ts` en las landings, `src/lib/pixels/pixels.ts` en el sitio; mantener ambas copias iguales).

Identificadores de AGRODEVEC (27-12-2026), por defecto en el código:

| Medidor | Identificador |
|---|---|
| Insight Tag de LinkedIn (Partner ID) | `10368266` |
| Conversión LinkedIn «Solicitud de demostración» | `33283402` |
| Conversión LinkedIn «Contacto por WhatsApp» | `33283410` |
| Píxel de Meta | `2315244469256443` |

Cada uno se puede cambiar con su variable `NEXT_PUBLIC_*`; una variable vacía desactiva esa red y la CSP deja de abrir su dominio.

Dónde y cuándo se cargan:
- **Solo en páginas públicas:** las landings y el sitio. **Nunca** en la plataforma Terra Link ni en el CRM, donde hay cédulas, fincas, pagos o documentos.
- En el sitio, tampoco en `/confirmar` ni en `/preferencias`, porque su dirección lleva un código personal. En la confirmación de las landings, el código se quita de la dirección antes de cargar nada.
- Solo después de que la persona acepta las cookies de **Marketing** (medición de campañas).
- Nunca con Global Privacy Control.
- Al revocar el permiso, la página se recarga sin ellos.
- La CSP abre solo `snap.licdn.com`, `px.ads.linkedin.com`, `connect.facebook.net` y `www.facebook.com`.

Eventos:

| Momento | Meta | LinkedIn |
|---|---|---|
| Carga de una página pública | `PageView` | Insight Tag |
| Formulario de demo enviado con éxito (sitio `/demo` y landing de demo) | `Lead` | conversión **33283402** |
| Clic en cualquier botón o enlace de WhatsApp | `Contact` | conversión **33283410** |
| Formulario de un recurso enviado | `Lead` | — |
| Correo confirmado y recurso descargado | `CompleteRegistration` | — |

«Con éxito» significa que el servidor aceptó la solicitud y envió el correo de confirmación. El lead entra al CRM cuando confirma.

**No se envían nombre, correo ni lo escrito en los formularios** a LinkedIn ni a Meta.

**Botón de WhatsApp:** es el mismo del sitio (verde, flotante, abajo a la derecha; en celular solo el ícono, encima del botón fijo).

El primer mensaje que llega a WhatsApp Business tiene cuatro partes:
- un saludo;
- la landing de origen;
- lo que busca la persona;
- una **referencia fija** al final, para buscar y etiquetar los chats. La referencia incluye la red del anuncio cuando se conoce por `utm_source`.

| Landing | Mensaje | Referencia |
|---|---|---|
| Checklist EUDR | «Hola, equipo de AGRODEVEC 👋 / Les escribo desde la página del *Checklist de preparación EUDR*. Quiero saber qué le falta a mi cacao para cumplir lo que pide el comprador europeo.» | `Ref: LP-CHECKLIST · LinkedIn` o `· Meta` |
| Guía de trazabilidad | «… desde la página de la *Guía práctica de trazabilidad*. Quiero ordenar la trazabilidad de mis productores, parcelas y lotes.» | `Ref: LP-GUIA · …` |
| Demostración | «… desde la página de *Demostración de Terra Link*. Quiero agendar una demostración de la plataforma.» | `Ref: LP-DEMO · …` |

En la página de confirmación (se abre desde el correo, sin UTM) la referencia sale de la campaña que devuelve el CRM y se añade «Ya confirmé mi correo y descargué el documento» o «Ya confirmé mi solicitud».

**Sitio web (mismo formato):** todos los enlaces de WhatsApp del sitio (botón flotante, pie de página, contacto, oficina, formularios, confirmación y resultado del diagnóstico) usan el mismo saludo e indican **la página desde la que se escribe**. Se definen en `apps/marketing/src/lib/contact/whatsapp.ts` (`paginaWeb`, `whatsappMessage`).

| Página | Cómo aparece en el mensaje | Referencia |
|---|---|---|
| `/` | la página de *Inicio* del sitio web · «Quiero conocer Terra Link.» | `WEB-INICIO` |
| `/plataforma` | la página de *Plataforma* · «Quiero saber cómo funciona la plataforma.» | `WEB-PLATAFORMA` |
| `/precios` | la página de *Precios* · «Quiero conocer los planes y precios para mi operación.» | `WEB-PRECIOS` |
| `/demo`, `/condiciones-demo` | *Solicitar demostración* / *Condiciones de la demostración* | `WEB-DEMO` |
| `/diagnostico` | *Evaluación de trazabilidad* | `WEB-DIAGNOSTICO` |
| `/eudr` | *EUDR* | `WEB-EUDR` |
| `/integraciones` | *Integraciones* | `WEB-INTEGRACIONES` |
| `/soluciones/…` | *Soluciones · (tipo de organización)* | `WEB-SOLUCIONES` |
| `/recursos/…` | la página del recurso *(nombre)* | `WEB-RECURSOS` |
| `/blog/…` | el artículo *(título)* del blog de Terra Link | `WEB-BLOG` |
| `/nosotros`, `/contacto` | *Nosotros* / *Contacto* | `WEB-NOSOTROS` / `WEB-CONTACTO` |
| `/privacidad`, `/cookies` | *Privacidad* / *Cookies* | `WEB-PRIVACIDAD` |
| `/confirmar`, `/preferencias` | la confirmación de mi correo / *Preferencias de correo* | `WEB-CONFIRMACION` / `WEB-PREFERENCIAS` |

Después de un formulario se añade «Soy (nombre), de (empresa); acabo de completar el formulario» y el interés del formulario (demo, evaluación, recurso). Si la persona llegó desde un anuncio, la referencia termina en `· LinkedIn` o `· Meta`.

**Sugerencia para WhatsApp Business:** crear etiquetas `LP-CHECKLIST`, `LP-GUIA` y `LP-DEMO` para las landings y `WEB-…` para el sitio (al menos `WEB-INICIO`, `WEB-PLATAFORMA`, `WEB-PRECIOS`, `WEB-BLOG`), y asignarlas según la referencia. Los mensajes se editan en `apps/landings/src/campanas/index.ts` (campo `whatsapp` y función `mensajeWhatsapp`).

**Políticas del sitio** (versión `2026-12-27`):
- `/privacidad` incluye LinkedIn Ireland y Meta Platforms Ireland: datos, finalidad y base legal (consentimiento), destinatarios y transferencias.
- `/cookies` describe el Insight Tag y el píxel de Meta.
- Los textos del aviso de cookies nombran a LinkedIn y Meta.
- **Pendiente: revisión legal.**

## 6. Cómo crear la siguiente landing

1. Copiar la entrada `checklistEudr` en `apps/landings/src/campanas/index.ts`, cambiar `slug`, textos, variantes por red y recurso, y añadirla a `CAMPANAS`.
2. El diseño es común (`components/LandingView.tsx`); si una campaña necesita otra sección, se añade como bloque opcional del tipo `Campana`.
3. Añadir el caso a `apps/crm/scripts/qa-landings.ts` y su portada en `public/portadas/`.

## 7. Ejecutar en local

```bash
npm run dev:landings        # http://localhost:3003/checklist-eudr (copia los PDF desde apps/marketing)
```
Variables de `apps/landings`:
- `CRM_URL`, `CRM_INGEST_SECRET`;
- `NEXT_PUBLIC_LANDINGS_URL`;
- `NEXT_PUBLIC_SITE_URL` (enlaces de privacidad, cookies y demo);
- opcionales (por defecto, los identificadores de AGRODEVEC): `NEXT_PUBLIC_LINKEDIN_PARTNER_ID`, `NEXT_PUBLIC_LINKEDIN_CONVERSION_DEMO`, `NEXT_PUBLIC_LINKEDIN_CONVERSION_WHATSAPP`, `NEXT_PUBLIC_META_PIXEL_ID`. Las mismas sirven para el sitio.

En el CRM: `LANDINGS_URL`.

## 8. Pruebas (27-12-2026)

**v3, landings: `apps/crm/scripts/qa-landings.ts`, 97/97.** Cubre las tres landings y se ejecuta sobre compilaciones de producción con los identificadores reales; LinkedIn, Meta y WhatsApp se simulan en el navegador.

Por landing:
- noindex;
- solo enlaces a privacidad, cookies y WhatsApp;
- variante por red;
- barra de urgencia;
- maqueta del PDF o del producto (ilustrativa);
- primer mensaje de WhatsApp con el saludo, la landing de origen y la referencia `LP-…` con la red (también en la confirmación); el clic dispara la conversión 33283410 y `Contact`;
- herramienta interactiva (prueba rápida, cadena o selector por tipo de organización);
- formulario por pasos y reenvío con espera;
- pendiente en el CRM;
- demo: conversión 33283402 y `Lead`; recursos: `Lead` sin conversión de demo;
- el código se quita de la dirección al confirmar;
- PDF o confirmación de demo;
- contacto verificado con UTM y página;
- eventos `FORM_SUBMITTED` y `CONTENT_DOWNLOADED`, o `DEMO_REQUESTED` en la demo.

Además:
- cookies (rechazo, recuerdo, preferencias, revocación);
- GPC;
- CSP;
- celular;
- consola sin errores.

**Sitio: `apps/crm/scripts/qa-sitio-medidores.ts`, 26/26.** Cubre:
- CSP;
- sin medidores antes de decidir ni al rechazar;
- al aceptar se cargan los identificadores reales con `PageView`;
- WhatsApp dispara la conversión 33283410;
- la demo enviada dispara la conversión 33283402 y la solicitud queda pendiente en el CRM;
- nada en `/confirmar` ni en `/preferencias`, aun con permiso;
- GPC;
- las políticas mencionan a LinkedIn y Meta;
- el mensaje de WhatsApp indica la página (inicio, plataforma, precios, soluciones, recurso, contacto, pie de página, artículo del blog con su título) y la red del anuncio.

Evidencia: `docs/marketing/evidencia/landing-demo-medidores-2026-12-27/`. Versiones anteriores en `landings-v2-2026-12-27/` y `landing-checklist-2026-12-27/`.

Otras comprobaciones:
- CRM: vitest 81/81;
- `npm run typecheck` en todo el monorepo;
- compilación de las landings sin variables (como el CI): la CSP no abre dominios externos.

Evidencia: `docs/marketing/evidencia/landings-v2-2026-12-27/`. La v1 está en `landing-checklist-2026-12-27/`.

**PDF:** se quitó el dominio anterior (`agtech.ec`) que seguía impreso en la última página de los dos PDF. Ahora se indica solo WhatsApp hasta tener dominio. Ambos PDF se regeneraron con el mismo formato y número de páginas.

## 9. Pendientes antes de lanzar

- **Aprobación** del diseño y los textos por el propietario.
- Dominio y subdominio de landings, TLS y SMTP real (mismo bloque de producción ya aplazado).
- **Medidores:** instalados con los identificadores reales. Falta:
  - verificar el dominio en Meta Business y en LinkedIn Campaign Manager una vez publicado;
  - comprobar en esas consolas que llegan los eventos;
  - revisión legal de las políticas de privacidad y de cookies.
- Revisar fechas, sanciones y clasificación de riesgo de Ecuador antes de lanzar (MKT-03 §5). La barra de urgencia cambia sola de texto al pasar cada fecha.
- Audiencias de retargeting en LinkedIn y Meta (visitantes de las landings de recursos) apuntando a `/demo-terra-link`.
