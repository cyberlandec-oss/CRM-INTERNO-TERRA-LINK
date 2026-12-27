/**
 * Maqueta ilustrativa de la vista de un lote en Terra Link (sin datos reales). Códigos y cifras son los del ejemplo
 * de la guía práctica de trazabilidad. Se marca como «Imagen ilustrativa».
 */
export function ProductoMock({ grande = false }: { grande?: boolean }) {
  return (
    <figure className={`lp-app${grande ? " lp-app--lg" : ""}`} aria-label="Imagen ilustrativa de la vista de un lote en Terra Link">
      <div className="lp-app__bar" aria-hidden><i /><i /><i /><span>Terra Link · Lote L-0418</span></div>
      <div className="lp-app__body" aria-hidden>
        <div className="lp-app__head">
          <div><small>Lote</small><strong>L-0418</strong></div>
          <span className="lp-app__badge">Expediente: listo para revisión</span>
        </div>
        <div className="lp-app__kpis">
          <div><small>Entrada</small><b>1 400 kg</b></div>
          <div><small>Mermas</small><b>−850 kg</b></div>
          <div><small>Saldo</small><b>550 kg</b></div>
        </div>
        <ol className="lp-app__trace">
          <li><span>Embarque</span>EXP-0142</li>
          <li><span>Entregas</span>E-1201 · E-1202 · E-1203</li>
          <li><span>Parcelas</span>PA-07 · PA-12 <em>geolocalizadas</em></li>
        </ol>
        {grande && (
          <ul className="lp-app__checks">
            <li className="ok">Geolocalización completa</li>
            <li className="ok">Evidencia vinculada</li>
            <li className="warn">1 documento por vencer</li>
          </ul>
        )}
      </div>
      <figcaption>Imagen ilustrativa · datos de ejemplo</figcaption>
    </figure>
  );
}
