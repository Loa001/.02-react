function MensajeError({ error, onReintentar }) {
  const mensaje = error?.message ?? 'Ocurrió un error inesperado.'

  return (
    <div className="estado estado-error" role="alert">
      <div className="estado-icono" aria-hidden="true">!</div>
      <h3>No pudimos cargar la información</h3>
      <p className="muted">{mensaje}</p>
      {onReintentar && (
        <button type="button" className="btn btn-outline" onClick={onReintentar}>
          Reintentar
        </button>
      )}
    </div>
  )
}

export default MensajeError