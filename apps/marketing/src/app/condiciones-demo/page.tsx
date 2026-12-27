import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { LegalPage } from "@/components/marketing/LegalPage";
import { DEMO_TERMS_VERSION } from "@/lib/legal/demo-terms";

export const metadata: Metadata = pageMetadata({ title: "Condiciones de la demo de Terra Link", description: "Qué incluye la demo de autoservicio de Terra Link (3 a 5 días), qué datos usa, qué no incluye y cuándo se cierra.", path: "/condiciones-demo" });

/**
 * Condiciones de la demo de autoservicio (MKT-16 §11, decisión 8). Borrador propio pendiente de revisión legal.
 * Cambiar el texto exige subir DEMO_TERMS_VERSION (lib/legal/demo-terms.ts): la aceptación guarda esa versión.
 */
export default function CondicionesDemoPage() {
  return (
    <LegalPage title="Condiciones de la demo de Terra Link" updated={`25 de diciembre de 2026 · versión ${DEMO_TERMS_VERSION}`}>
      <p>
        La demo de autoservicio le permite probar Terra Link por su cuenta durante unos días, con datos de ejemplo y el rol que corresponde a su tipo
        de empresa. Estas condiciones explican qué incluye y qué no. Al marcar «Acepto las condiciones de la demo» en el diagnóstico, usted las acepta.
      </p>

      <h2 id="que-es">1. Qué es la demo</h2>
      <ul>
        <li>Es un espacio de prueba propio, llamado «DEMO · su empresa», separado de las instalaciones reales de Terra Link y de las demás demos.</li>
        <li>Trae <strong>datos de ejemplo sintéticos</strong> (productores, parcelas, entregas y lotes ficticios). No contiene datos de otras empresas.</li>
        <li>Se otorga por <strong>3 a 5 días</strong> según el resultado del diagnóstico; puede extenderse una vez a pedido suyo.</li>
        <li>Es gratuita y no le obliga a contratar.</li>
      </ul>

      <h2 id="acceso">2. Acceso</h2>
      <ul>
        <li>El acceso es personal. Le enviamos un enlace de un solo uso (válido 72 horas) para que cree su propia contraseña. Nunca le enviaremos una contraseña por correo.</li>
        <li>No comparta su acceso. Si necesita que otra persona de su empresa la pruebe, escríbanos.</li>
        <li>Podemos rechazar, suspender o cerrar una demo ante un uso indebido, un correo que no corresponda a la empresa declarada o razones de seguridad.</li>
      </ul>

      <h2 id="uso">3. Uso permitido</h2>
      <ul>
        <li>Evaluar la plataforma para su organización. No está permitido usarla en producción, cargar datos personales de terceros sin autorización, intentar acceder a otros espacios ni hacer pruebas de carga o de seguridad sin acuerdo previo.</li>
        <li>Si sube información propia, hágalo solo con datos que tenga derecho a usar. Recomendamos usar los datos de ejemplo.</li>
        <li>Algunas funciones están limitadas en la demo: integraciones externas (webhooks), análisis satelital con proveedores y compartir información con otras organizaciones reales.</li>
      </ul>

      <h2 id="no-incluye">4. Qué no incluye</h2>
      <ul>
        <li>La demo <strong>no certifica el cumplimiento del Reglamento (UE) 2023/1115 (EUDR)</strong> ni de ninguna otra norma.</li>
        <li><strong>No presenta declaraciones de diligencia debida (DDS)</strong> ante el sistema oficial de la Unión Europea. Los resultados, puntajes y estados que muestra son internos y de ejemplo.</li>
        <li>No incluye soporte en producción ni acuerdos de nivel de servicio.</li>
      </ul>

      <h2 id="datos">5. Sus datos</h2>
      <ul>
        <li>Usamos su nombre, correo y empresa para crear su acceso y acompañar la demo, según nuestra <Link href="/privacidad">política de privacidad</Link>.</li>
        <li>Registramos métricas de uso agregadas (por ejemplo, si ingresó, cuántos días la usó y qué pasos completó: cargar una parcela, formar un lote, conectar el asistente de IA). No usamos el contenido que usted cargue para fines comerciales.</li>
        <li>Al vencer, la demo queda <strong>en modo de solo lectura durante 30 días</strong>. Después se cierra: su acceso se desactiva y borramos sus datos de contacto de ese espacio.</li>
      </ul>

      <h2 id="contacto">6. Contacto</h2>
      <p>Para dudas, una extensión o el cierre anticipado de su demo, responda a cualquiera de nuestros correos o escríbanos desde la página de <Link href="/contacto">contacto</Link>.</p>
    </LegalPage>
  );
}
