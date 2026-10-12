/**
 * Gráficos ligeros (SVG/HTML renderizados en el servidor, sin librerías). Reglas de la guía de visualización:
 * un solo tono para magnitud, marcas finas con extremos redondeados, sin doble eje, valores en tinta (no en color de serie),
 * tooltip en cada marca (<title>) y tabla equivalente debajo para accesibilidad.
 */
type FunnelStep = { label: string; value: number; goal?: number; hint?: string };

export function Funnel({ steps, caption }: { steps: FunnelStep[]; caption: string }) {
  const max = Math.max(1, ...steps.map((s) => Math.max(s.value, s.goal ?? 0)));
  return (
    <figure style={{ margin: 0 }}>
      <div className="funnel" role="img" aria-label={caption}>
        {steps.map((s, i) => {
          const prev = i > 0 ? steps[i - 1].value : null;
          const rate = prev ? `${Math.round((s.value / prev) * 100)} %` : null;
          return (
            <div className="funnel-row" key={s.label} title={`${s.label}: ${s.value}${s.goal ? ` · meta ${s.goal}` : ""}${rate ? ` · paso ${rate}` : ""}`}>
              <span>{s.label}</span>
              <div className="funnel-bar">
                <span style={{ width: `${(s.value / max) * 100}%` }} />
                {s.goal ? <i style={{ left: `calc(${(s.goal / max) * 100}% - 1px)` }} aria-hidden /> : null}
              </div>
              <span className="funnel-val">
                {s.value}
                <small>{s.goal ? `meta ${s.goal}` : rate ? `${rate} del paso anterior` : ""}</small>
              </span>
            </div>
          );
        })}
      </div>
      <figcaption className="legend">
        <span><i style={{ background: "var(--seq-4)" }} /> Resultado del periodo</span>
        <span><i style={{ background: "var(--grave)", width: 2, height: 12 }} /> Meta de 90 días</span>
      </figcaption>
    </figure>
  );
}

export function WeeklyBars({ data, caption, goalPerWeek }: { data: { label: string; value: number }[]; caption: string; goalPerWeek?: number }) {
  const W = 980;
  const H = 220;
  const pad = { l: 28, r: 8, t: 10, b: 26 };
  const max = Math.max(2, Math.ceil(Math.max(goalPerWeek ?? 0, ...data.map((d) => d.value))));
  const step = (W - pad.l - pad.r) / Math.max(1, data.length);
  const bw = Math.max(6, Math.min(28, step - 8));
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / max);
  const ticks = Array.from(new Set([0, Math.round(max / 2), max]));
  return (
    <figure style={{ margin: 0 }}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={caption}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="grid-line" x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end">{t}</text>
          </g>
        ))}
        {goalPerWeek ? <line className="goal" x1={pad.l} x2={W - pad.r} y1={y(goalPerWeek)} y2={y(goalPerWeek)} /> : null}
        {data.map((d, i) => {
          const x = pad.l + i * step + (step - bw) / 2;
          const h = Math.max(0, H - pad.b - y(d.value));
          return (
            <g key={d.label}>
              <rect className="mark" x={x} y={y(d.value)} width={bw} height={h} rx={Math.min(4, bw / 2)} tabIndex={0}>
                <title>{`Semana del ${d.label}: ${d.value}`}</title>
              </rect>
              {(data.length <= 14 || i % 2 === 0) && (
                <text x={x + bw / 2} y={H - 8} textAnchor="middle">{d.label.slice(5)}</text>
              )}
            </g>
          );
        })}
        <line className="axis" x1={pad.l} x2={W - pad.r} y1={H - pad.b} y2={H - pad.b} />
      </svg>
      {goalPerWeek ? (
        <figcaption className="legend">
          <span><i style={{ background: "var(--seq-4)" }} /> Leads por semana</span>
          <span><i style={{ background: "var(--grave)", width: 12, height: 2 }} /> Ritmo necesario para la meta ({goalPerWeek.toFixed(1)} / semana)</span>
        </figcaption>
      ) : null}
    </figure>
  );
}

const SEQ = ["var(--seq-1)", "var(--seq-3)", "var(--seq-5)"];

export function MaturityBars({ rows }: { rows: { label: string; inicial: number; en_desarrollo: number; avanzado: number }[] }) {
  return (
    <div className="stack">
      {rows.map((r) => {
        const total = r.inicial + r.en_desarrollo + r.avanzado || 1;
        const parts = [
          { k: "Inicial", v: r.inicial },
          { k: "En desarrollo", v: r.en_desarrollo },
          { k: "Avanzado", v: r.avanzado },
        ];
        return (
          <div key={r.label}>
            <div className="row-between small"><strong>{r.label}</strong><span className="muted">{total} diagnósticos</span></div>
            <div className="stacked" role="img" aria-label={`${r.label}: ${parts.map((p) => `${p.k} ${p.v}`).join(", ")}`}>
              {parts.map((p, i) => (p.v ? <span key={p.k} style={{ width: `${(p.v / total) * 100}%`, background: SEQ[i] }} title={`${p.k}: ${p.v} (${Math.round((p.v / total) * 100)} %)`} /> : null))}
            </div>
          </div>
        );
      })}
      <div className="legend">
        {["Inicial", "En desarrollo", "Avanzado"].map((k, i) => (
          <span key={k}><i style={{ background: SEQ[i], border: "1px solid var(--linea)" }} /> {k}</span>
        ))}
      </div>
    </div>
  );
}

/** Lista con barra horizontal de magnitud (ranking) + valores en texto. */
export function BarList({ rows, valueLabel = "", max }: { rows: { label: string; value: number; extra?: React.ReactNode }[]; valueLabel?: string; max?: number }) {
  const m = max ?? Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="muted small">Sin datos en el periodo.</p>;
  return (
    <table className="t">
      <tbody>
        {rows.map((r) => (
          <tr key={r.label}>
            <td style={{ width: "38%" }}>{r.label}</td>
            <td>
              <div className="funnel-bar" style={{ height: 12 }} title={`${r.label}: ${r.value}${valueLabel}`}>
                <span style={{ width: `${(r.value / m) * 100}%` }} />
              </div>
            </td>
            <td className="num" style={{ width: 70 }}><strong>{r.value}</strong>{valueLabel}</td>
            {r.extra !== undefined && <td className="num small muted" style={{ width: 140 }}>{r.extra}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
