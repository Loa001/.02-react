function EstadoVacio({ titulo, descripcion, children }) {
  return (
    <div className="estado estado-vacio">
      <div className="estado-icono" aria-hidden="true">◇</div>
      <h3>{titulo}</h3>
      {descripcion && <p className="muted">{descripcion}</p>}
      {children && <div className="estado-acciones">{children}</div>}
    </div>
  )
}

export default EstadoVacio