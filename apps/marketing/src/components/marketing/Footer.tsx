import Link from "next/link";
import { site } from "@/content/marketing/site";
import { AgrodevecWordmark, TerraLinkLogo } from "@/components/ui/BrandMarks";
import { ConsentPreferencesButton } from "./ConsentBanner";
import { WHATSAPP, whatsappHref } from "@/lib/contact/whatsapp";
import { OFFICE } from "@/lib/contact/office";
import { SocialLinks } from "@/components/ui/SocialLinks";

/** Footer global (H01-T035). */
export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <AgrodevecWordmark inverse />
            <p>{site.footer.tagline}</p>
            <p>{site.footer.platformLine}</p>
            <Link href="/plataforma" className="site-footer__platform" aria-label="Plataforma Terra Link">
              <TerraLinkLogo inverse compact={false} height={32} />
            </Link>
            <address className="site-footer__contact">
              <span className="site-footer__label">Oficina</span>
              {OFFICE.street}
              <br />
              {OFFICE.city}, {OFFICE.country}
              <br />
              <a href={OFFICE.phoneHref}>Tel. {OFFICE.phoneDisplay}</a>
              <br />
              <a href={whatsappHref("contact", { ctaId: "whatsapp_footer" })} target="_blank" rel="noopener noreferrer">WhatsApp {WHATSAPP.display}<span className="visually-hidden"> (abre WhatsApp)</span></a>
            </address>
            <SocialLinks className="social-links social-links--footer" />
          </div>
          {site.footer.columns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="site-footer__column">
              <h2>{column.title}</h2>
              <ul>
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="site-footer__legal">
          <span>© {year} AGRODEVEC</span>
          {site.footer.legal.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
          <ConsentPreferencesButton label={site.footer.preferences} />
        </div>
      </div>
    </footer>
  );
}
