import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { LegalPage } from "@/components/marketing/LegalPage";
import { OFFICE } from "@/lib/contact/office";
import { PRIVACY_POLICY_VERSION } from "@/lib/legal/privacy";

export const metadata: Metadata = pageMetadata({ title: "Política de privacidad", description: "Cómo AGRODEVEC trata los datos personales de su sitio web y formularios, conforme a la Ley Orgánica de Protección de Datos Personales (LOPDP).", path: "/privacidad" });

const SECTIONS = [
  ["resumen", "Resumen"],
  ["responsable", "1. Quién es el responsable"],
  ["datos", "2. Qué datos tratamos"],
  ["finalidades", "3. Para qué los usamos y con qué base legal"],
  ["decisiones", "4. Clasificación de solicitudes y decisiones automatizadas"],
  ["conservacion", "5. Cuánto tiempo los conservamos"],
  ["destinatarios", "6. Con quién los compartimos"],
  ["transferencias", "7. Transferencias internacionales"],
  ["derechos", "8. Sus derechos y cómo ejercerlos"],
  ["comunicaciones", "9. Comunicaciones comerciales y baja"],
  ["seguridad", "10. Seguridad"],
  ["menores", "11. Menores de edad y datos de terceros"],
  ["cookies", "12. Cookies"],
  ["cambios", "13. Cambios en esta política"],
] as const;

/**
 * Política de privacidad basada en la LOPDP (R.O. 5.º Supl. 459, 26-05-2021), en especial
 * art. 7 (bases de legitimación), art. 12 (derecho a la información) y arts. 13–20 (derechos).
 * Borrador pendiente de revisión legal: los datos entre corchetes los completa la empresa.
 */
export default function PrivacidadPage() {
  return (
    <LegalPage title="Política de privacidad" updated={`27 de diciembre de 2026 · versión ${PRIVACY_POLICY_VERSION}`}>
      <p>
        En AGRODEVEC cuidamos los datos que nos confía. Esta política explica, en lenguaje claro, qué datos personales recogemos a través de
        este sitio web y de sus formularios, para qué los usamos, con quién los compartimos y cómo puede ejercer sus derechos, conforme a la
        Ley Orgánica de Protección de Datos Personales del Ecuador (LOPDP) y su Reglamento.
      </p>

      <nav className="legal-toc" aria-label="Contenido de la política">
        <p className="legal-toc__title">Contenido</p>
        <ol>
          {SECTIONS.map(([id, label]) => (
            <li key={id}><a href={`#${id}`}>{label}</a></li>
          ))}
        </ol>
      </nav>

      <section id="resumen" aria-labelledby="h-resumen" className="legal-summary">
        <h2 id="h-resumen">Resumen</h2>
        <table>
          <tbody>
            <tr><th scope="row">Responsable</th><td>AGRODEVEC ([Razón social], RUC [número]) · {OFFICE.street}, {OFFICE.city}, {OFFICE.country} · {OFFICE.phoneDisplay}</td></tr>
            <tr><th scope="row">Qué datos</th><td>Los que usted escribe en los formularios (nombre, empresa, cargo, correo, tipo de empresa, mercado, estado de su trazabilidad y, si lo completa, el diagnóstico), el origen de su visita y, solo si las acepta, cookies de analítica y de marketing (LinkedIn y Meta).</td></tr>
            <tr><th scope="row">Para qué</th><td>Responder a su solicitud (demostración, diagnóstico, recurso o contacto) y, solo si lo autoriza aparte, enviarle recursos por correo.</td></tr>
            <tr><th scope="row">Base legal</th><td>Su consentimiento y la atención de su solicitud previa a un posible contrato.</td></tr>
            <tr><th scope="row">Con quién</th><td>Con proveedores que nos prestan servicios (alojamiento, gestión de contactos, correo) y, solo si acepta las cookies de marketing, con LinkedIn y Meta para medir nuestras campañas. No vendemos sus datos.</td></tr>
            <tr><th scope="row">Sus derechos</th><td>Acceso, rectificación y actualización, eliminación, oposición, portabilidad, suspensión, no ser objeto de decisiones solo automatizadas y revocación del consentimiento.</td></tr>
            <tr><th scope="row">Cómo ejercerlos</th><td>Escribiendo a [correo de privacidad], llamando al {OFFICE.phoneDisplay} o en nuestra oficina. Respondemos en un máximo de 15 días.</td></tr>
          </tbody>
        </table>
      </section>

      <h2 id="responsable">1. Quién es el responsable</h2>
      <ul>
        <li><strong>Responsable del tratamiento:</strong> [Razón social], que opera con el nombre comercial AGRODEVEC. Terra Link es la plataforma de trazabilidad de AGRODEVEC.</li>
        <li><strong>RUC:</strong> [número].</li>
        <li><strong>Domicilio:</strong> {OFFICE.street}, {OFFICE.city}, {OFFICE.country}.</li>
        <li><strong>Teléfono:</strong> <a href={OFFICE.phoneHref}>{OFFICE.phoneDisplay}</a>.</li>
        <li><strong>Correo para temas de privacidad:</strong> [correo de privacidad].</li>
        <li><strong>Delegado de protección de datos:</strong> [nombre y contacto, si corresponde designarlo].</li>
      </ul>
      <p>
        Esta política se aplica a los datos que recogemos en este sitio web, en sus formularios y en las conversaciones que usted inicie con
        nosotros desde él (correo o WhatsApp). Los datos que nuestros clientes registran dentro de la plataforma Terra Link se rigen por el
        contrato y las condiciones de servicio de esa plataforma.
      </p>

      <h2 id="datos">2. Qué datos tratamos</h2>
      <table tabIndex={0} aria-label="Datos que tratamos">
        <thead><tr><th>Categoría</th><th>Datos</th><th>De dónde vienen</th></tr></thead>
        <tbody>
          <tr><td>Identificación y contacto profesional</td><td>Nombre, apellido, empresa u organización, cargo y correo corporativo.</td><td>Usted, en los formularios.</td></tr>
          <tr><td>Perfil de su organización</td><td>Tipo de empresa, mercado o destino principal y estado actual de su trazabilidad.</td><td>Usted, en los formularios.</td></tr>
          <tr><td>Diagnóstico de trazabilidad</td><td>Sus respuestas a las 20 preguntas y el resultado por bloque.</td><td>Usted, si completa el diagnóstico.</td></tr>
          <tr><td>Mensajes</td><td>El texto que escriba en el formulario de contacto y lo que nos envíe por correo o WhatsApp, incluido su número de teléfono.</td><td>Usted, si decide escribirnos.</td></tr>
          <tr><td>Preferencias</td><td>Si acepta recibir comunicaciones, qué temas prefiere y, si se da de baja, la fecha de la baja.</td><td>Usted, en los formularios y en la página de preferencias.</td></tr>
          <tr><td>Origen de la visita</td><td>Campaña o enlace por el que llegó (parámetros UTM), página y botón desde el que envió el formulario, fecha y hora.</td><td>El sitio, al enviar un formulario.</td></tr>
          <tr><td>Datos técnicos</td><td>Dirección IP y datos del navegador, usados para seguridad y para evitar envíos automatizados.</td><td>El sitio, de forma automática.</td></tr>
          <tr><td>Uso del sitio</td><td>Páginas visitadas, tiempo de lectura, página de referencia, campaña (UTM) y botones pulsados, con un identificador aleatorio. Si envía un formulario, se relacionan con su solicitud.</td><td>Solo si acepta las cookies de analítica.</td></tr>
          <tr><td>Medición de campañas</td><td>Que visitó una página pública del sitio o de nuestras campañas, que envió el formulario de demostración o de un recurso, o que pulsó el botón de WhatsApp, con los identificadores de las cookies de LinkedIn y Meta. No les enviamos su nombre, su correo ni lo que escribe en los formularios.</td><td>El Insight Tag de LinkedIn y el píxel de Meta, solo si acepta las cookies de marketing.</td></tr>
        </tbody>
      </table>
      <p>
        <strong>No solicitamos datos sensibles</strong> (salud, origen étnico, ideología, datos biométricos u otros de categorías especiales).
        Le pedimos que no los incluya en los mensajes. Los campos obligatorios son los necesarios para atender su solicitud: si no los completa,
        no podremos responderle. Si los datos son inexactos, podríamos no atenderle correctamente.
      </p>

      <h2 id="finalidades">3. Para qué los usamos y con qué base legal</h2>
      <table tabIndex={0} aria-label="Finalidades y bases legales">
        <thead><tr><th>Finalidad</th><th>Base legal (art. 7 LOPDP)</th></tr></thead>
        <tbody>
          <tr><td>Responder a su solicitud de demostración, diagnóstico, recurso o contacto, y entregarle lo que pidió.</td><td>Su consentimiento y la ejecución de medidas precontractuales a petición suya.</td></tr>
          <tr><td>Calcular y mostrarle el resultado del diagnóstico de trazabilidad.</td><td>Su consentimiento.</td></tr>
          <tr><td>Ordenar las solicitudes según el tipo de organización e interés para que le atienda la persona adecuada (ver la sección 4).</td><td>Su consentimiento.</td></tr>
          <tr><td>Hacer seguimiento comercial de su solicitud (coordinar la demostración, enviarle el resumen y la propuesta).</td><td>Ejecución de medidas precontractuales a petición suya.</td></tr>
          <tr><td>Enviarle por correo recursos, guías y novedades sobre trazabilidad.</td><td>Su consentimiento específico, solo si marca la casilla opcional. Puede retirarlo en cualquier momento.</td></tr>
          <tr><td>Medir el uso del sitio para mejorarlo y, si nos envió una solicitud, conocer qué páginas y contenidos le interesaron para atenderle mejor (no se toman decisiones automáticas con efectos jurídicos: un miembro del equipo revisa cada caso).</td><td>Su consentimiento a las cookies de analítica, que puede retirar en cualquier momento.</td></tr>
          <tr><td>Medir el resultado de nuestras campañas en LinkedIn, Facebook e Instagram (visitas, solicitudes de demostración, descargas y contactos por WhatsApp) y mostrar anuncios relacionados a quienes ya visitaron el sitio.</td><td>Su consentimiento a las cookies de marketing, que puede retirar en cualquier momento.</td></tr>
          <tr><td>Proteger el sitio y los formularios frente a abusos, fraudes y envíos automatizados.</td><td>Interés legítimo de AGRODEVEC en la seguridad de sus sistemas.</td></tr>
          <tr><td>Conservar la prueba de su consentimiento y atender reclamos o requerimientos de autoridades.</td><td>Cumplimiento de obligaciones legales.</td></tr>
        </tbody>
      </table>
      <p>No usaremos sus datos para finalidades distintas de estas sin informarle antes y, cuando corresponda, pedir su consentimiento.</p>

      <h2 id="decisiones">4. Clasificación de solicitudes y decisiones automatizadas</h2>
      <p>
        Usamos reglas para ordenar las solicitudes según el perfil de la organización y el interés mostrado (por ejemplo, para decidir a quién
        contactar primero o qué contenido enviarle). Para eso asignamos una puntuación interna con su tipo de organización, mercado, cargo y las interacciones que usted tiene con nuestros correos, recursos y páginas de soluciones. El resultado del diagnóstico es una lectura orientativa de sus respuestas: no evalúa ni
        certifica el cumplimiento de ninguna norma.
      </p>
      <p>
        Estas reglas no producen decisiones con efectos jurídicos sobre usted ni le afectan de forma significativa: siempre interviene una
        persona de nuestro equipo. Si lo desea, puede pedirnos que revisemos manualmente cómo se clasificó su solicitud (art. 20 LOPDP).
      </p>

      <h2 id="conservacion">5. Cuánto tiempo los conservamos</h2>
      <table tabIndex={0} aria-label="Plazos de conservación">
        <thead><tr><th>Datos</th><th>Plazo</th></tr></thead>
        <tbody>
          <tr><td>Solicitudes, diagnóstico y seguimiento comercial</td><td>24 meses desde su última interacción con nosotros, salvo que se convierta en cliente (en ese caso, mientras dure la relación contractual y los plazos legales posteriores).</td></tr>
          <tr><td>Visitas al sitio sin formulario (identificador aleatorio)</td><td>90 días; el identificador caduca a los 12 meses sin visitas.</td></tr>
          <tr><td>Visitas al sitio relacionadas con su solicitud</td><td>12 meses desde cada visita. Se borran antes si retira el permiso de analítica.</td></tr>
          <tr><td>Comunicaciones comerciales</td><td>Hasta que retire su consentimiento. Después conservamos solo su correo en una lista de exclusión para no volver a escribirle.</td></tr>
          <tr><td>Prueba del consentimiento (fecha, texto aceptado y versión de esta política)</td><td>Mientras se traten los datos y durante el plazo de prescripción de posibles reclamos.</td></tr>
          <tr><td>Registros técnicos de seguridad</td><td>90 días.</td></tr>
          <tr><td>Conversaciones por WhatsApp</td><td>24 meses desde el último mensaje, salvo que pida antes su eliminación.</td></tr>
        </tbody>
      </table>
      <p>Al terminar estos plazos eliminamos los datos o los anonimizamos de forma que ya no permitan identificarle.</p>

      <h2 id="destinatarios">6. Con quién los compartimos</h2>
      <p>No vendemos ni alquilamos sus datos. Solo los comparten con nosotros proveedores que nos prestan servicios, actúan por nuestra cuenta como encargados del tratamiento y están obligados por contrato a protegerlos:</p>
      <ul>
        <li><strong>Alojamiento del sitio web:</strong> Vercel Inc.</li>
        <li><strong>Gestión de contactos:</strong> sistema propio de AGRODEVEC (CRM interno), con acceso restringido al personal autorizado. <strong>Servidor de base de datos y envío de correos:</strong> [proveedor de alojamiento y de correo elegidos].</li>
        <li><strong>Analítica web</strong>, solo si acepta esas cookies: [proveedor].</li>
        <li><strong>Mensajería</strong>, solo si usted decide escribirnos por WhatsApp: WhatsApp (Meta Platforms), según sus propias condiciones.</li>
      </ul>
      <p>
        <strong>Medición de campañas (LinkedIn y Meta).</strong> Solo si usted acepta las cookies de marketing, las páginas públicas del sitio y de
        nuestras campañas cargan el Insight Tag de LinkedIn (LinkedIn Ireland Unlimited Company) y el píxel de Meta (Meta Platforms Ireland Ltd.,
        para Facebook e Instagram). Estas empresas reciben los datos de la fila «Medición de campañas» de la sección 2 y los tratan también según
        sus propias políticas de privacidad, en las que puede consultar sus derechos frente a ellas. Nunca se cargan en la plataforma Terra Link ni en
        páginas con datos de productores, fincas, pagos o documentos, ni si su navegador envía la señal Global Privacy Control.
      </p>
      <p>También podremos comunicar datos a autoridades públicas cuando una ley o una orden judicial lo exija.</p>

      <h2 id="transferencias">7. Transferencias internacionales</h2>
      <p>
        Algunos de nuestros proveedores alojan los datos fuera del Ecuador (por ejemplo, en Estados Unidos o en la Unión Europea); LinkedIn y Meta pueden tratar los datos de medición de campañas en esos mismos lugares. En esos casos
        aplicamos las garantías que exige la LOPDP para las transferencias internacionales: [cláusulas contractuales tipo u otro mecanismo
        aplicable]. Puede pedirnos más información sobre estas garantías escribiendo a [correo de privacidad].
      </p>

      <h2 id="derechos">8. Sus derechos y cómo ejercerlos</h2>
      <p>En cualquier momento puede ejercer, de forma gratuita, sus derechos de:</p>
      <ul>
        <li><strong>Acceso:</strong> saber qué datos suyos tratamos (art. 13).</li>
        <li><strong>Rectificación y actualización:</strong> corregir datos inexactos o incompletos (art. 14).</li>
        <li><strong>Eliminación:</strong> pedir que borremos sus datos (art. 15).</li>
        <li><strong>Oposición:</strong> oponerse a un tratamiento, incluido el envío de comunicaciones comerciales (art. 16).</li>
        <li><strong>Portabilidad:</strong> recibir sus datos en un formato estructurado y de uso común (art. 17).</li>
        <li><strong>Suspensión del tratamiento</strong> (art. 19).</li>
        <li><strong>No ser objeto de decisiones basadas únicamente en tratamientos automatizados</strong> (art. 20).</li>
        <li><strong>Revocar su consentimiento</strong>, sin que ello afecte a la licitud del tratamiento realizado antes.</li>
      </ul>
      <p><strong>Cómo hacerlo:</strong></p>
      <ol>
        <li>Escríbanos a [correo de privacidad], llámenos al <a href={OFFICE.phoneHref}>{OFFICE.phoneDisplay}</a> o acérquese a nuestra oficina en {OFFICE.street}, {OFFICE.city}.</li>
        <li>Indique qué derecho quiere ejercer y el correo con el que nos dio sus datos.</li>
        <li>Si es necesario para proteger sus datos, le pediremos que confirme su identidad.</li>
        <li>Responderemos en un plazo máximo de 15 días.</li>
      </ol>
      <p>
        Para dejar de recibir correos basta con usar el enlace de baja que incluye cada mensaje o la <Link href="/preferencias">página de preferencias</Link>.
      </p>
      <p>
        Si considera que no hemos atendido correctamente su solicitud, puede presentar un reclamo ante la <strong>Superintendencia de Protección
        de Datos Personales</strong> del Ecuador.
      </p>

      <h2 id="comunicaciones">9. Comunicaciones comerciales y baja</h2>
      <ul>
        <li>Solo le enviamos recursos y novedades por correo si marcó la casilla opcional en el formulario. Sin esa casilla, solo recibe lo que pidió.</li>
        <li>Enviamos como máximo un correo automatizado cada tres días.</li>
        <li>Cada correo incluye un enlace para elegir qué recibir o darse de baja. La baja se aplica de inmediato a todos nuestros envíos de marketing.</li>
        <li>Solo le escribimos por WhatsApp si usted inició la conversación, y para temas de su solicitud.</li>
      </ul>

      <h2 id="seguridad">10. Seguridad</h2>
      <p>
        Aplicamos medidas técnicas y organizativas proporcionales al riesgo: conexión cifrada (HTTPS), validación de los formularios en el servidor,
        controles contra envíos automatizados, registros de actividad sin datos personales innecesarios y acceso restringido al personal que necesita
        los datos para atender su solicitud. Si se produjera una vulneración de seguridad que afecte a sus datos, la notificaremos a la autoridad y,
        cuando corresponda, a usted, en los plazos que establece la LOPDP.
      </p>

      <h2 id="menores">11. Menores de edad y datos de terceros</h2>
      <p>
        Este sitio está dirigido a empresas y profesionales. No recogemos a sabiendas datos de menores de 18 años. Si nos da datos de otra persona
        (por ejemplo, de un colega), declara que la ha informado y que cuenta con su autorización.
      </p>

      <h2 id="cookies">12. Cookies</h2>
      <p>
        Usamos cookies técnicas necesarias para que el sitio funcione y, solo si las acepta, cookies de analítica y cookies de marketing de LinkedIn
        y Meta. Puede cambiar su elección en
        cualquier momento desde «Preferencias de cookies» en el pie de página. Más detalle en la <Link href="/cookies">política de cookies</Link>.
      </p>

      <h2 id="cambios">13. Cambios en esta política</h2>
      <p>
        Si modificamos esta política, publicaremos la nueva versión en esta página con su fecha y número de versión. Si el cambio afecta a las
        finalidades o a sus derechos, se lo comunicaremos antes de aplicarlo y, cuando la ley lo exija, le pediremos de nuevo su consentimiento.
        Guardamos la versión que aceptó cada persona al enviar un formulario.
      </p>
    </LegalPage>
  );
}
