import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";
import { ConsentPreferencesButton } from "@/components/marketing/ConsentBanner";

export const metadata: Metadata = {
  title: "Política de cookies",
  description: "Qué cookies y almacenamiento local usa el sitio de AG TECH EC y cómo cambiar sus preferencias.",
  alternates: { canonical: "/cookies" },
};

/** Refleja el comportamiento real del sitio (src/lib/consent, src/lib/attribution, src/lib/analytics). */
export default function CookiesPage() {
  return (
    <LegalPage title="Política de cookies" updated="octubre de 2026">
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
            <td><code>agtech.consent.v1</code> (almacenamiento local)</td>
            <td>Recordar sus preferencias de cookies.</td>
            <td>Hasta que la borre o cambie su decisión</td>
          </tr>
          <tr>
            <td><strong>Origen de la solicitud</strong><br />Propias, de sesión</td>
            <td><code>agtech.session_id</code>, <code>agtech.first_touch</code>, <code>agtech.last_touch</code> (almacenamiento de sesión)</td>
            <td>Asociar a su formulario la campaña y el botón desde el que llegó. No se comparten con terceros ni se usan para seguirle en otros sitios.</td>
            <td>Se borran al cerrar el navegador</td>
          </tr>
          <tr>
            <td><strong>Seguimiento de su solicitud</strong><br />Propia, se crea al enviar un formulario</td>
            <td><code>agtech_cid</code> (cookie)</td>
            <td>Identificador cifrado, sin datos personales, que relaciona su solicitud con las páginas que visite después. Solo se usa si acepta las cookies analíticas; si no, no se registra ninguna visita.</td>
            <td>180 días</td>
          </tr>
          <tr>
            <td><strong>Analítica</strong><br />Solo con su permiso</td>
            <td>[Herramienta de analítica y nombres de sus cookies]</td>
            <td>Medir visitas, páginas vistas y uso de botones para mejorar el contenido.</td>
            <td>[Según la herramienta]</td>
          </tr>
          <tr>
            <td><strong>Marketing</strong><br />Solo con su permiso</td>
            <td>Ninguna por ahora</td>
            <td>Si en el futuro se usan, servirán para medir campañas publicitarias. Se informará aquí antes de activarlas.</td>
            <td>—</td>
          </tr>
        </tbody>
      </table>

      <h2>Sin su permiso no medimos</h2>
      <p>Mientras no acepte la analítica, los eventos de uso no salen de su navegador. Si rechaza, el sitio funciona igual.</p>

      <h2>Cómo borrar estos datos</h2>
      <p>Puede borrar las cookies y el almacenamiento del sitio desde la configuración de privacidad de su navegador. Al hacerlo, le volveremos a preguntar sus preferencias.</p>
    </LegalPage>
  );
}
