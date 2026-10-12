# MKT-02 — Base de captación: formulario, WhatsApp, UTM y eventos

**Paquete 1 de MKT-01** · **Fecha:** 2026-10-04 · **Estado:** implementado en `apps/marketing` (pendiente: revisión legal de privacidad/cookies y elección de CRM en Fase 5)

---

## 1. Decisiones aplicadas

| Decisión | Aplicación |
|---|---|
| **WhatsApp — opción B** | Ningún botón abre WhatsApp directamente. Todo CTA lleva a un formulario (demo, diagnóstico, recurso o contacto). En la confirmación aparece **“Continuar por WhatsApp”** con un mensaje prellenado: nombre, empresa, intención y referencia del CTA de origen. El botón flotante y “Contacto” llevan a `/contacto`. |
| **Formulario de 8 campos** | Nombre · Apellido · Empresa · Cargo · Email corporativo · Tipo de empresa (8) · Mercado/destino (6) · Estado de trazabilidad (4). Mensaje opcional en demo y contacto. Consentimiento obligatorio y opt-in de marketing separado y opcional. |
| **Tipo de empresa → segmento** | Exportador, Procesador → exportadores · Acopiador, Cooperativa, Productor → cooperativas · Importador, Fabricante → compradores · Otro → sin segmento. Enterprise se identifica por la cuenta, no por el formulario. |
| **Políticas legales** | `/privacidad` y `/cookies` publicadas como **borrador visible** con los 17 puntos del art. 12 LOPDP cubiertos o marcados entre corchetes. |

## 2. Recorrido del lead (WF-01 en el sitio)

```text
CTA (con cta_id) ──► formulario ──► /api/leads ──► confirmación
   │                      │              │              ├─ Descargar PDF (recursos)
   │                      │              │              └─ Continuar por WhatsApp (mensaje + ref)
   │                      │              └─ valida · honeypot · rate limit · eventos CRM
   │                      └─ adjunta first_touch / last_touch (UTM + página + cta_id)
   └─ guarda el CTA como last_touch en la sesión
```

Mensaje de ejemplo generado:
> Hola, soy Ana de Exportadora Demo. Acabo de completar el formulario en agtech.ec.
> Quiero recibir el recurso: Checklist de preparación EUDR.
> (ref: resource_checklist_eudr)

## 3. Mapeo de eventos: sitio → CRM

El sitio emite **eventos de navegación** (analítica, solo con consentimiento). El endpoint de leads emite **eventos de CRM** (taxonomía MKT-00 §10). Solo los segundos alimentan el scoring.

| Evento del sitio | ¿Va al CRM? | Evento CRM resultante |
|---|---|---|
| `HOME_VIEWED`, `SOLUTION_PAGE_VIEWED`, `CTA_CLICKED`, `FAQ_OPENED`, `SOLUTION_SELECTED` | No (solo analítica) | — |
| `PLATFORM_EXPLORED`, `EUDR_CONTENT_EXPLORED`, `INTEGRATION_CTA_CLICKED` | Solo si el contacto ya existe | `PRODUCT_VIEWED` |
| Envío de formulario (cualquier tipo) | Sí | `FORM_SUBMITTED` (+ `CONTACT_CREATED` o actualización, `ACCOUNT_ASSOCIATED` en el CRM) |
| Envío de formulario de demo | Sí | `DEMO_REQUESTED` → WF-04 |
| Envío de formulario de recurso | Sí | `CONTENT_DOWNLOADED` |
| Envío de formulario de contacto | Sí | `COMMERCIAL_INTENT_DETECTED` → WF-04 |
| Envío de formulario de diagnóstico | Sí | `FORM_SUBMITTED` (el `DIAGNOSIS_STARTED` llegará con el cuestionario del paquete 4) |
| `WHATSAPP_CLICKED` (en la confirmación) | Sí, como atributo | `whatsapp_handoff = true` en el contacto |

Implementación: `CRM_EVENTS` en `src/app/api/leads/route.ts`. Hoy el lead se registra en el log del servidor (datos personales redactados en producción) hasta conectar el CRM.

## 4. Convención de UTM

**Reglas:** todo en minúsculas, sin tildes ni espacios, palabras separadas con guion bajo. Nunca usar UTM en enlaces internos del sitio.

| Parámetro | Uso | Valores permitidos |
|---|---|---|
| `utm_source` | Plataforma o emisor | `linkedin`, `facebook`, `instagram`, `google`, `email`, `whatsapp`, `evento`, `partner_{nombre}`, `referido` |
| `utm_medium` | Tipo de canal | `organico`, `pagado`, `email`, `social_dm`, `qr`, `referral` |
| `utm_campaign` | Campaña | `{motor}_{tema}_{aaaa}q{n}` — motor: `in` (inbound) o `abm`. Ej.: `in_eudr_checklist_2026q4`, `abm_tier1_2026q4` |
| `utm_content` | Pieza o variante | `{formato}_{variante}`. Ej.: `carrusel_a`, `post_parcelas`, `email_n03`, `firma_correo` |

**Separación Inbound/ABM (MKT-00 §2):** toda campaña de cuentas estratégicas empieza por `abm_`. El dashboard Inbound excluye `utm_campaign LIKE 'abm_%'`, y el ABM las cuenta por cuenta, no por lead.

**Ejemplos:**

| Pieza | URL |
|---|---|
| Post orgánico de LinkedIn sobre el checklist | `/recursos/checklist-eudr?utm_source=linkedin&utm_medium=organico&utm_campaign=in_eudr_checklist_2026q4&utm_content=post_a` |
| Correo 3 de nurturing | `/soluciones/exportadores?utm_source=email&utm_medium=email&utm_campaign=in_nurturing_2026q4&utm_content=email_n03` |
| Mensaje directo a cuenta Tier 1 | `/demo?utm_source=linkedin&utm_medium=social_dm&utm_campaign=abm_tier1_2026q4&utm_content=dm_{cuenta}` |
| QR en un evento | `/diagnostico?utm_source=evento&utm_medium=qr&utm_campaign=in_feria_cacao_2026q4` |

Registrar cada URL de campaña en una hoja compartida (fecha, responsable, pieza, URL completa).

## 5. Pendientes del paquete

| Pendiente | Responsable |
|---|---|
| Completar los datos entre corchetes de privacidad y cookies; revisión legal | Legal |
| Confirmar plazos de conservación (24 meses / 90 días propuestos) | Legal / Comercial |
| Conectar `/api/leads` al CRM elegido en Fase 5 | Tecnología |
| Centro de preferencias y enlace de baja en correos (paquete 3) | Marketing |
