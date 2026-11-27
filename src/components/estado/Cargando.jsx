function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="estado estado-cargando" role="status">
      <span className="spinner" aria-hidden="true" />
      <p className="muted">{texto}</p>
    </div>
  )
}

export default Cargando