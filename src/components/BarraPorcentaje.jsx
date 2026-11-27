function BarraPorcentaje({ etiqueta, porcentaje, detalle }) {
  const valor = porcentaje ?? 0
  const nivel = valor >= 80 ? 'alto' : valor >= 50 ? 'medio' : 'bajo'

  return (
    <div className="barra">
      <div className="barra-texto">
        <span>{etiqueta}</span>
        <strong>{porcentaje === null ? '—' : `${porcentaje}%`}</strong>
      </div>
      <div
        className="barra-fondo"
        role="progressbar"
        aria-label={etiqueta}
        aria-valuenow={valor}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={`barra-relleno barra-${nivel}`} style={{ width: `${valor}%` }} />
      </div>
      {detalle && <span className="barra-detalle muted">{detalle}</span>}
    </div>
  )
}

export default BarraPorcentaje