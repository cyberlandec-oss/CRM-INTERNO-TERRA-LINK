import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/marketing/LegalPage";
import { ConsentPreferencesButton } from "@/components/marketing/ConsentBanner";

export const metadata: Metadata = pageMetadata({ title: "Política de cookies", description: "Qué cookies y almacenamiento local usa el sitio de AGRODEVEC y cómo cambiar sus preferencias.", path: "/cookies" });

/** Refleja el comportamiento real del sitio (src/lib/consent, src/lib/attribution, src/lib/analytics). */
export default function CookiesPage() {
  return (
    <LegalPage title="Política de cookies" updated="diciembre de 2026">
      <p>
        Este sitio usa almacenamiento en su navegador (cookies, almacenamiento local y de sesión) para funcionar y, solo con su permiso, para medir cómo se usa.
        Puede cambiar su decisión en cualquier momento: <ConsentPreferencesButton label="Abrir preferencias de cookies" />.
      </p>

      <h2>Qué usamos</h2>
      <table>
        <thead><tr><th>Categoría</th><th>Elemento</th><th>Para qué</th><th>Duración</th></tr></thead>
        <tbody>
          <tr>
            <td><strong>Necesarias</strong><br />Siempre activas</td>
            <td><code>agrodevec.consent.v1</code> (almacenamiento local)</td>
            <td>Recordar sus preferencias de cookies.</td>
            <td>Hasta que la borre o cambie su decisión</td>
          </tr>
          <tr>
            <td><strong>Origen de la solicitud</strong><br />Propias, de sesión</td>
            <td><code>agrodevec.session_id</code>, <code>agrodevec.first_touch</code>, <code>agrodevec.last_touch</code> (almacenamiento de sesión)</td>
            <td>Asociar a su formulario la campaña y el botón desde el que llegó. No se comparten con terceros ni se usan para seguirle en otros sitios.</td>
            <td>Se borran al cerrar el navegador</td>
          </tr>
          <tr>
            <td><strong>Analítica propia</strong><br />Solo con su permiso</td>
            <td><code>agrodevec_vid</code> (cookie) y <code>agrodevec.visit_session</code> (almacenamiento local)</td>
            <td>Identificador aleatorio, sin datos personales, para contar visitas y saber qué páginas y artículos interesan más. Registra la página, su título, el tiempo de lectura, la página de referencia y la campaña (UTM). No registra lo que escribe en formularios ni le sigue en otros sitios. Si completa un formulario, sus visitas anteriores y posteriores se relacionan con su solicitud para que el equipo le atienda mejor.</td>
            <td>12 meses desde su última visita (la sesión se cierra tras 30 minutos sin actividad)</td>
          </tr>
          <tr>
            <td><strong>Seguimiento de su solicitud</strong><br />Solo con su permiso, se crea al enviar un formulario</td>
            <td><code>agrodevec_cid</code> (cookie)</td>
            <td>Identificador cifrado, sin datos personales, que relaciona su solicitud con las páginas que visite después. Si no acepta la analítica no se crea.</td>
            <td>180 días</td>
          </tr>
          <tr>
            <td><strong>Marketing</strong><br />Solo con su permiso</td>
            <td>
              Insight Tag de LinkedIn y píxel de Meta, en las páginas públicas de este sitio y de nuestras campañas (cookies como <code>li_fat_id</code>, <code>_fbp</code>, <code>_fbc</code>).
              Nunca en la plataforma Terra Link
            </td>
            <td>
              Medir qué anuncio de LinkedIn, Facebook o Instagram le llevó a la página, si solicitó una demostración o un recurso y si pulsó el botón de WhatsApp, para mejorar las campañas y mostrar anuncios relacionados.
              No enviamos su nombre ni su correo a LinkedIn ni a Meta. Solo se cargan si usted acepta «Marketing» en el aviso de cookies, nunca en las páginas que llevan un código personal en la dirección (confirmación de correo, preferencias) y no si su navegador envía la señal Global Privacy Control.
            </td>
            <td>Las fija cada red; por ejemplo, <code>_fbp</code>: 90 días; <code>li_fat_id</code>: 30 días</td>
          </tr>
        </tbody>
      </table>

      <h2>Sin su permiso no medimos</h2>
      <p>Mientras no acepte la analítica, los eventos de uso no salen de su navegador y no se crean <code>agrodevec_vid</code> ni <code>agrodevec_cid</code>. Si rechaza, el sitio funciona igual. También respetamos la señal «Global Privacy Control» de su navegador: si está activa, no registramos visitas aunque haya aceptado.</p>

      <h2>Si cambia de opinión</h2>
      <p>Al retirar el permiso de analítica borramos las cookies <code>agrodevec_vid</code> y <code>agrodevec_cid</code> y eliminamos de nuestros sistemas las páginas registradas con ese identificador. Las visitas de personas que no completan un formulario se eliminan a los 90 días.</p>
      <p>Con el cambio de marca a AGRODEVEC, las cookies y claves llevan el prefijo <code>agrodevec</code>. Si su navegador conserva las anteriores (<code>agtech_vid</code>, <code>agtech_cid</code>, <code>agtech.consent.v1</code>), respetamos su decisión, la trasladamos al nombre nuevo y borramos la anterior.</p>

      <h2>Cómo borrar estos datos</h2>
      <p>Puede borrar las cookies y el almacenamiento del sitio desde la configuración de privacidad de su navegador. Al hacerlo, le volveremos a preguntar sus preferencias.</p>
    </LegalPage>
  );
}
