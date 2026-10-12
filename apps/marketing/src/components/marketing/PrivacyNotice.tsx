import { PRIVACY_POLICY_PATH } from "@/lib/legal/privacy";

/**
 * Primera capa de información (LOPDP art. 12) que acompaña a todos los formularios.
 * El enlace abre en otra pestaña para que la persona no pierda lo que ya escribió.
 */
export function PrivacyNotice() {
  return (
    <aside className="privacy-notice" aria-label="Información básica sobre protección de datos">
      <p className="privacy-notice__title">Información básica sobre protección de datos</p>
      <dl>
        <div><dt>Responsable</dt><dd>AG TECH EC · Av. de los Shyris N35-174 y Suecia, Quito, Ecuador · +593 2 515 5524.</dd></div>
        <div><dt>Finalidad</dt><dd>Responder a su solicitud y, solo si lo autoriza, enviarle recursos por correo.</dd></div>
        <div><dt>Base legal</dt><dd>Su consentimiento, que puede retirar en cualquier momento.</dd></div>
        <div><dt>Destinatarios</dt><dd>Proveedores que nos prestan servicios (alojamiento web, gestión de contactos y correo). No vendemos sus datos.</dd></div>
        <div><dt>Sus derechos</dt><dd>Acceso, rectificación, eliminación, oposición, portabilidad y suspensión del tratamiento.</dd></div>
      </dl>
      <p>
        <a href={`${PRIVACY_POLICY_PATH}#resumen`} target="_blank" rel="noopener">
          Leer la política de privacidad completa<span className="visually-hidden"> (se abre en una pestaña nueva)</span>
        </a>
      </p>
    </aside>
  );
}
