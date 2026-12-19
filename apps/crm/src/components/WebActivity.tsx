import type { contactWebSummary } from "@/lib/engine/web";
import { fmtDate } from "@/lib/time/business";
import { Badge } from "./ui";

type Summary = NonNullable<Awaited<ReturnType<typeof contactWebSummary>>>;

/** MKT-15 · Actividad en el sitio de un contacto (cookie agrodevec_vid con consentimiento). */
export function WebActivity({ data, compact = false }: { data: Summary | null; compact?: boolean }) {
  if (!data) {
    return (
      <section className="card">
        <h2>Actividad en el sitio</h2>
        <p className="small muted mt">Sin visitas registradas. Solo se registran si la persona aceptó las cookies analíticas; si las rechazó, aquí no aparecerá nada.</p>
      </section>
    );
  }
  const ft = data.firstTouch;
  return (
    <section className="card">
      <div className="card-head"><h2>Actividad en el sitio</h2><p>Con consentimiento de analítica · {data.visitors} {data.visitors === 1 ? "navegador" : "navegadores"}{data.devices.length ? ` (${data.devices.map((d) => (d === "movil" ? "móvil" : d)).join(", ")})` : ""}</p></div>
      <div className="grid grid-2 mt">
        <dl className="kv small">
          <dt>Primera visita</dt><dd>{fmtDate(data.firstSeenAt, true)}</dd>
          <dt>Llegó por</dt><dd><Badge tone="brand">{data.channel}</Badge>{ft?.utms?.utm_campaign ? <span className="muted"> · {ft.utms.utm_campaign}</span> : null}</dd>
          <dt>Página de entrada</dt><dd className="mono">{ft?.landing ?? "—"}</dd>
          <dt>Antes de convertir</dt><dd>{data.preSessions} {data.preSessions === 1 ? "sesión" : "sesiones"} · {data.prePageviews} páginas{data.daysToConvert !== null ? ` · ${data.daysToConvert} ${data.daysToConvert === 1 ? "día" : "días"} hasta el formulario` : ""}</dd>
        </dl>
        <div>
          <p className="small"><strong>Lo que más vio</strong></p>
          <ul className="small" style={{ margin: "4px 0 0", paddingLeft: 18 }}>
            {data.topGroups.map(([g, n]) => <li key={g}>{g} <span className="muted">({n})</span></li>)}
          </ul>
          {data.reads.length > 0 && (
            <>
              <p className="small mt"><strong>Leyó</strong></p>
              <ul className="small" style={{ margin: "4px 0 0", paddingLeft: 18 }}>
                {data.reads.map((r) => <li key={r.path + r.at.toISOString()}>{(r.title || r.path).replace(/ · AGRODEVEC$/, "")} <span className="muted">· {r.seconds ?? 0} s · {r.scroll ?? 0} %</span></li>)}
              </ul>
            </>
          )}
        </div>
      </div>
      {!compact && (
        <details className="box mt">
          <summary>Últimas páginas vistas</summary>
          <table className="t mt">
            <thead><tr><th>Fecha</th><th>Página</th><th>Grupo</th><th></th></tr></thead>
            <tbody>
              {data.recent.map((r) => (
                <tr key={r.path + r.at.toISOString()}><td className="small">{fmtDate(r.at, true)}</td><td className="mono small">{r.path}</td><td className="small">{r.group}</td><td>{r.pre ? <Badge>antes del formulario</Badge> : null}</td></tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </section>
  );
}
