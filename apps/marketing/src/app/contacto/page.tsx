import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { LeadForm } from "@/components/marketing/LeadForm";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { WHATSAPP, whatsappHref } from "@/lib/contact/whatsapp";
import { OFFICE } from "@/lib/contact/office";

export const metadata: Metadata = pageMetadata({ title: "Contacto con el equipo de Terra Link", description: "Hable con el equipo de AGRODEVEC. Oficina en Av. de los Shyris N35-174 y Suecia, Quito. Teléfono +593 2 515 5524.", path: "/contacto" });

export default function ContactoPage() {
  return (
    <>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="container">
          <p className="eyebrow">Contacto</p>
          <h1 id="page-title">Hable con nuestro equipo</h1>
          <p>Cuéntenos quién es y qué necesita revisar de su trazabilidad. Al enviar el formulario podrá continuar la conversación por WhatsApp ({WHATSAPP.display}).</p>
        </div>
      </section>
      <div className="page-body">
        <div className="container contact-layout">
          <LeadForm type="contact" submitLabel="Enviar y continuar" />
          <aside className="contact-office" aria-labelledby="office-title">
            <h2 id="office-title">Nuestra oficina</h2>
            <address>
              {OFFICE.street}
              <br />
              {OFFICE.city}, {OFFICE.country}
            </address>
            <p>
              <strong>Teléfono:</strong> <a href={OFFICE.phoneHref}>{OFFICE.phoneDisplay}</a>
              <br />
              <strong>WhatsApp:</strong>{" "}
              <a href={whatsappHref("contact", { ctaId: "whatsapp_contacto" })} target="_blank" rel="noopener noreferrer">{WHATSAPP.display}</a>
            </p>
            <SocialLinks className="social-links social-links--contact" label="Síganos" />
          </aside>
        </div>
      </div>
    </>
  );
}
