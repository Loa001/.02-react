import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { usePlayer } from '../context/PlayerContext.js'
import { api } from '../services/api.js'
import { POSICIONES } from '../utils/validaciones.js'

function EquipoDetalle() {
  const { id } = useParams()
  const { sesionActiva } = usePlayer()

  const [equipo, setEquipo] = useState(null)
  const [jugadores, setJugadores] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [seleccion, setSeleccion] = useState({})
  const [procesando, setProcesando] = useState(false)

  useEffect(() => {
    if (!sesionActiva) return

    Promise.all([api.equipos.obtener(id), api.jugadores.listar()])
      .then(([equipoEncontrado, listaJugadores]) => {
        setEquipo(equipoEncontrado)
        setJugadores(listaJugadores)
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false))
  }, [id, sesionActiva])

  function limpiarAvisos() {
    setError('')
    setMensaje('')
  }

  async function asignar(posicion) {
    limpiarAvisos()
    const jugadorId = Number(seleccion[posicion])

    if (!jugadorId) {
      setError(`Selecciona un jugador para la posición ${posicion}.`)
      return
    }

    setProcesando(true)
    try {
      const actualizado = await api.equipos.asignarJugador(id, { jugadorId, posicion })
      setEquipo(actualizado)
      setSeleccion({ ...seleccion, [posicion]: '' })
      setMensaje(`Jugador asignado como ${posicion}.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setProcesando(false)
    }
  }

  async function quitar(integrante) {
    limpiarAvisos()
    setProcesando(true)
    try {
      const actualizado = await api.equipos.quitarJugador(id, integrante.jugadorId)
      setEquipo(actualizado)
      setMensaje(`${integrante.nombre} salió de la posición ${integrante.posicion}.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setProcesando(false)
    }
  }

  if (!sesionActiva) {
    return (
      <section className="container page">
        <div className="card form-card success-card">
          <h2>No has iniciado sesión</h2>
          <p className="muted">Inicia sesión para ver la plantilla del equipo.</p>
          <Link to="/login" className="btn btn-gold">Iniciar sesión</Link>
        </div>
      </section>
    )
  }

  if (cargando) {
    return (
      <section className="container page">
        <p className="muted">Cargando equipo…</p>
      </section>
    )
  }

  if (!equipo) {
    return (
      <section className="container page">
        <div className="alert alert-error">{error || 'No se encontró el equipo.'}</div>
        <Link to="/equipos" className="btn btn-outline">Volver a equipos</Link>
      </section>
    )
  }

  const idsEnEquipo = equipo.integrantes.map((i) => i.jugadorId)
  const candidatos = jugadores.filter(
    (j) => j.servidor === equipo.region && !idsEnEquipo.includes(j.id)
  )

  return (
    <section className="container page">
      <Link to="/equipos" className="volver">← Volver a equipos</Link>

      <h2 className="dashboard-title">
        <span className="etiqueta">{equipo.etiqueta}</span> {equipo.nombre}
      </h2>
       <p className="muted">
        Región {equipo.region} · {equipo.integrantes.length} de 5 posiciones ocupadas ·{' '}
        <Link to={`/coincidencias?equipo=${equipo.id}`}>Ver coincidencias de horario</Link>
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {mensaje && <div className="alert alert-ok">{mensaje}</div>}

      <div className="slots">
        {POSICIONES.map((posicion) => {
          const integrante = equipo.integrantes.find((i) => i.posicion === posicion)

          return (
            <div key={posicion} className={integrante ? 'card slot' : 'card slot slot-vacio'}>
              <span className="slot-pos">{posicion}</span>

              {integrante ? (
                <>
                  <h3>{integrante.nombre}</h3>
                  <p className="muted">{integrante.riotId}</p>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => quitar(integrante)} disabled={procesando}>
                    Quitar
                  </button>
                </>
              ) : (
                <>
                  <p className="muted">Posición libre</p>
                  <select
                    value={seleccion[posicion] ?? ''}
                    onChange={(e) => setSeleccion({ ...seleccion, [posicion]: e.target.value })}
                  >
                    <option value="">Elegir jugador…</option>
                    {candidatos.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.nombre} ({j.posicion})
                      </option>
                    ))}
                  </select>
                  <button type="button" className="btn btn-gold btn-sm" onClick={() => asignar(posicion)} disabled={procesando}>
                    Asignar
                  </button>
                </>
              )}
            </div>
          )
        })}
      </div>

      <p className="note">
        Solo aparecen jugadores del servidor {equipo.region}. Un jugador puede pertenecer a un solo equipo.
      </p>
    </section>
  )
}

export default EquipoDetalle