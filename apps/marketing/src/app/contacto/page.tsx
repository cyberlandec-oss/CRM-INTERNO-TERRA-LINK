import type { Metadata } from "next";
import { LeadForm } from "@/components/marketing/LeadForm";
import { WHATSAPP, whatsappHref } from "@/lib/contact/whatsapp";
import { OFFICE } from "@/lib/contact/office";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Hable con el equipo de AG TECH EC. Oficina en Av. de los Shyris N35-174 y Suecia, Quito. Teléfono +593 2 515 5524.",
  alternates: { canonical: "/contacto" },
};

export default function ContactoPage() {
  return (
    <>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="container">
          <p className="eyebrow">Contacto</p>
          <h1 id="page-title">Hable con nuestro equipo</h1>
          <p>Cuéntenos sobre su organización y sus prioridades de marketing o ventas. Al enviar el formulario podrá continuar la conversación por WhatsApp ({WHATSAPP.display}).</p>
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
          </aside>
        </div>
      </div>
    </>
  );
}
