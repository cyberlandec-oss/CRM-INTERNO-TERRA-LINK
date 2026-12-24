"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string; count?: number; group?: string };

export function Nav({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const path = usePathname();
  let lastGroup: string | undefined;
  return (
    <nav aria-label="Secciones del CRM" className="stack" style={{ gap: 2 }}>
      {items.map((item) => {
        // La entrada más específica gana (p. ej. /demos/autoservicio no marca también /demos).
        const longer = items.some((o) => o.href !== item.href && o.href.startsWith(item.href + "/") && (path === o.href || path.startsWith(o.href + "/")));
        const active = item.href === "/" ? path === "/" : !longer && (path === item.href || path.startsWith(item.href + "/"));
        const header = item.group && item.group !== lastGroup ? <div className="nav-group">{item.group}</div> : null;
        lastGroup = item.group;
        return (
          <div key={item.href}>
            {header}
            <Link className="nav-link" href={item.href} aria-current={active ? "page" : undefined} onClick={onNavigate}>
              <span>{item.label}</span>
              {item.count ? <span className="nav-count" aria-label={`${item.count} pendientes`}>{item.count}</span> : null}
            </Link>
          </div>
        );
      })}
    </nav>
  );
}
