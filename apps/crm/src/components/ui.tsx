import Link from "next/link";
import { scoreBand } from "@/lib/scoring/config";

export function PageHead({ title, sub, crumbs, actions }: { title: string; sub?: React.ReactNode; crumbs?: { href: string; label: string }[]; actions?: React.ReactNode }) {
  return (
    <header className="page-head">
      <div>
        {crumbs && (
          <div className="crumbs">
            {crumbs.map((c, i) => (
              <span key={c.href}>
                {i > 0 && " / "}
                <Link href={c.href}>{c.label}</Link>
              </span>
            ))}
          </div>
        )}
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {actions && <div className="row">{actions}</div>}
    </header>
  );
}

export function Flash({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const ok = typeof sp.ok === "string" ? sp.ok : null;
  const error = typeof sp.error === "string" ? sp.error : null;
  const denied = sp.denegado ? "No tiene permiso para esa sección. Pida acceso al superusuario." : null;
  if (!ok && !error && !denied) return null;
  return (
    <p className={`notice ${ok ? "ok" : "bad"}`} role={ok ? "status" : "alert"} style={{ marginBottom: 16 }}>
      {ok ?? error ?? denied}
    </p>
  );
}

export function Score({ value }: { value: number }) {
  const band = scoreBand(value);
  return (
    <span className={`score ${band.tone}`} title={`Lead Score ${value}/100 · ${band.label}`}>
      {value}
    </span>
  );
}

export function Badge({ children, tone }: { children: React.ReactNode; tone?: "ok" | "warn" | "bad" | "info" | "brand" | "dark" }) {
  return <span className={`badge ${tone ?? ""}`}>{children}</span>;
}

export function Stat({ label, value, sub, goal, current }: { label: string; value: React.ReactNode; sub?: React.ReactNode; goal?: number; current?: number }) {
  const pct = goal && current !== undefined ? Math.min(100, Math.round((current / goal) * 100)) : null;
  return (
    <div className="card stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {sub && <span className="stat-sub">{sub}</span>}
      {pct !== null && (
        <div className="meter" role="img" aria-label={`${pct} % de la meta`}>
          <span style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="empty">{children}</div>;
}

export const pct = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 1000) / 10} %` : "—");
