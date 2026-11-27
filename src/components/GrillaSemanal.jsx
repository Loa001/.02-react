import { useRef } from 'react'
import { DIAS_CORTOS, HORAS, claveFranja, formatearHora } from '../utils/horario.js'

// modo "editar": celdas que se marcan con clic o arrastrando.
// modo "mapa": mapa de calor de solo lectura (cuántos jugadores pueden en cada hora).
function GrillaSemanal({ modo = 'editar', seleccion, onCambiar, mapa, total = 0 }) {
  const pintando = useRef(null)

  function aplicar(clave) {
    const nueva = new Set(seleccion)
    if (pintando.current === 'agregar') nueva.add(clave)
    else nueva.delete(clave)
    onCambiar(nueva)
  }

  function empezar(clave) {
    pintando.current = seleccion.has(clave) ? 'quitar' : 'agregar'
    aplicar(clave)
  }

  function terminar() {
    pintando.current = null
  }

  function celda(dia, hora) {
    const clave = claveFranja(dia, hora)

    if (modo === 'mapa') {
      const franja = mapa.get(clave)
      const cantidad = franja?.disponibles ?? 0
      const intensidad = total > 0 ? cantidad / total : 0
      return (
        <td
          key={clave}
          className={cantidad === total && total > 0 ? 'celda celda-todos' : 'celda'}
          style={{ '--intensidad': intensidad }}
          title={franja ? `${cantidad}/${total}: ${franja.jugadores.join(', ')}` : `0/${total}`}
        >
          {cantidad > 0 ? cantidad : ''}
        </td>
      )
    }

    const activa = seleccion.has(clave)
    return (
      <td
        key={clave}
        className={activa ? 'celda celda-activa' : 'celda'}
        onPointerDown={(e) => {
          e.preventDefault()
          empezar(clave)
        }}
        onPointerEnter={() => pintando.current && aplicar(clave)}
        role="checkbox"
        aria-checked={activa}
        aria-label={`${DIAS_CORTOS[dia]} ${formatearHora(hora)}`}
      />
    )
  }

  return (
    <div className="grilla-wrap">
      <table className={`grilla grilla-${modo}`} onPointerUp={terminar} onPointerLeave={terminar}>
        <thead>
          <tr>
            <th />
            {DIAS_CORTOS.map((dia) => <th key={dia}>{dia}</th>)}
          </tr>
        </thead>
        <tbody>
          {HORAS.map((hora) => (
            <tr key={hora}>
              <th className="grilla-hora">{formatearHora(hora)}</th>
              {DIAS_CORTOS.map((_, dia) => celda(dia, hora))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default GrillaSemanal