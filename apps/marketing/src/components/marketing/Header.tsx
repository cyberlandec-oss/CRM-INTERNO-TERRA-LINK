"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/marketing/site";
import { TerraLinkLogo, TerraLinkWordmark } from "@/components/ui/BrandMarks";
import { CtaLink } from "@/components/ui/CtaLink";
import { Icon } from "@/components/ui/Icon";
import { track } from "@/lib/analytics/track";


/** S01 — Header global (H01-T018, RF-H01-001). */
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobilePanelRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Cerrar desplegables con clic fuera o Esc
  useEffect(() => {
    if (!openDropdown) return;
    const onPointer = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) setOpenDropdown(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenDropdown(null);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [openDropdown]);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  // Menú móvil: bloqueo de scroll, Esc y focus trap
  useEffect(() => {
    if (!mobileOpen) return;
    const panel = mobilePanelRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    focusables()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobile();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen, closeMobile]);

  const navClick = (id: string, href: string) => track("CTA_CLICKED", { section: "header", cta_id: `nav_${id}`, destination: href });

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <a className="skip-link" href="#contenido">{site.header.skipLink}</a>
      <div className="container site-header__inner">
        <Link href="/" className="site-header__logo" aria-label={site.header.logoLabel} onClick={() => navClick("logo", "/")}>
          <TerraLinkWordmark />
        </Link>

        <nav ref={navRef} className="site-nav" aria-label="Principal">
          <ul className="site-nav__list">
            {site.nav.map((item) =>
              item.children ? (
                <li key={item.id} className="site-nav__item">
                  <button
                    type="button"
                    className="site-nav__trigger"
                    aria-expanded={openDropdown === item.id}
                    aria-controls={`dropdown-${item.id}`}
                    onClick={() => setOpenDropdown((current) => (current === item.id ? null : item.id))}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown") {
                        event.preventDefault();
                        setOpenDropdown(item.id);
                        requestAnimationFrame(() =>
                          document.querySelector<HTMLElement>(`#dropdown-${item.id} a`)?.focus(),
                        );
                      }
                    }}
                  >
                    {item.label}
                    <Icon name="chevron" size={16} />
                  </button>
                  <ul id={`dropdown-${item.id}`} className="site-nav__dropdown" hidden={openDropdown !== item.id}>
                    {item.children.map((child) => (
                      <li key={child.id}>
                        <Link href={child.href} onClick={() => { navClick(child.id, child.href); setOpenDropdown(null); }}>
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={item.id} className="site-nav__item">
                  <Link href={item.href} className="site-nav__link" onClick={() => navClick(item.id, item.href)}>
                      {item.label}
                    </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="site-header__actions">
          <CtaLink href="/demo" ctaId="header_demo" section="header" event="DEMO_CTA_CLICKED" className="site-header__demo">
            <span className="only-desktop">{site.header.demo}</span>
            <span className="only-mobile">{site.header.demoShort}</span>
          </CtaLink>
          <button
            ref={menuButtonRef}
            type="button"
            className="site-header__menu-button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? site.header.closeMenu : site.header.openMenu}
            onClick={() => setMobileOpen(true)}
          >
            <Icon name="menu" />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-menu" ref={mobilePanelRef} className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menú">
          <div className="mobile-menu__top">
            <TerraLinkLogo compact={false} height={32} />
            <button type="button" className="site-header__menu-button" aria-label={site.header.closeMenu} onClick={closeMobile}>
              <Icon name="close" />
            </button>
          </div>
          <ul className="mobile-menu__list">
            {site.nav.map((item) =>
              item.children ? (
                <li key={item.id}>
                  <button
                    type="button"
                    className="mobile-menu__toggle"
                    aria-expanded={mobileSection === item.id}
                    aria-controls={`mobile-${item.id}`}
                    onClick={() => setMobileSection((current) => (current === item.id ? null : item.id))}
                  >
                    {item.label}
                    <span aria-hidden="true">{mobileSection === item.id ? "−" : "+"}</span>
                  </button>
                  <ul id={`mobile-${item.id}`} className="mobile-menu__sublist" hidden={mobileSection !== item.id}>
                    {item.children.map((child) => (
                      <li key={child.id}>
                        <Link href={child.href} onClick={() => { navClick(child.id, child.href); setMobileOpen(false); }}>
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={item.id}>
                  <Link href={item.href} className="mobile-menu__link" onClick={() => { navClick(item.id, item.href); setMobileOpen(false); }}>
                      {item.label}
                    </Link>
                </li>
              ),
            )}
          </ul>
          <div className="mobile-menu__actions">
            <CtaLink href="/demo" ctaId="header_demo" section="header" event="DEMO_CTA_CLICKED" onNavigate={() => setMobileOpen(false)}>
              {site.header.demo}
            </CtaLink>
            <CtaLink href="/diagnostico" ctaId="header_diagnosis" section="header" event="DIAGNOSIS_CTA_CLICKED" variant="secondary" onNavigate={() => setMobileOpen(false)}>
              {site.header.diagnosisMobile}
            </CtaLink>
          </div>
        </div>
      )}
    </header>
  );
}
