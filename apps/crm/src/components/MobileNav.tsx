"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Nav, type NavItem } from "@/components/Nav";

type MobileNavProps = { items: NavItem[]; children: ReactNode };

export function MobileNav({ items, children }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  const closeMenu = useCallback(() => {
    setOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusables = () => Array.from(panel?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    focusables()[0]?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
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
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, closeMenu]);

  return (
    <>
      <header className="mobile-crm-header">
        <div className="mobile-crm-brand" aria-label="AG TECH EC, CRM Terra Link">
          <strong>AG TECH EC</strong>
          <span>CRM · Terra Link</span>
        </div>
        <button
          ref={menuButtonRef}
          type="button"
          className="mobile-crm-menu-button"
          aria-expanded={open}
          aria-controls="crm-mobile-navigation"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setOpen(true)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </header>
      {open && (
        <div className="mobile-nav-layer">
          <button type="button" className="mobile-nav-scrim" aria-label="Cerrar menú" onClick={closeMenu} />
          <section id="crm-mobile-navigation" ref={panelRef} className="mobile-nav-panel" role="dialog" aria-modal="true" aria-label="Navegación del CRM">
            <div className="mobile-nav-panel__head">
              <div className="mobile-crm-brand" aria-hidden="true">
                <strong>AG TECH EC</strong>
                <span>CRM · Terra Link</span>
              </div>
              <button type="button" className="mobile-crm-menu-button mobile-crm-menu-button--close" aria-label="Cerrar menú" onClick={closeMenu}>
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <div className="mobile-nav-panel__links">
              <Nav items={items} onNavigate={closeMenu} />
            </div>
            <div className="mobile-nav-panel__account">{children}</div>
          </section>
        </div>
      )}
    </>
  );
}
