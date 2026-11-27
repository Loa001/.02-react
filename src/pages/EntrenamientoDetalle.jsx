import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { usePlayer } from '../context/PlayerContext.js'
import { api } from '../services/api.js'
import { useDatos } from '../hooks/useDatos.js'
import { formatearFechaHora } from '../utils/formato.js'
import Cargando from '../components/estado/Cargando.jsx'
import MensajeError from '../components/estado/MensajeError.jsx'

function EntrenamientoDetalle() {
  const { id } = useParams()
  const { jugador: sesion, sesionActiva } = usePlayer()

  const [marcas, setMarcas] = useState({})
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const {
    datos: entrenamiento,
    setDatos: setEntrenamiento,
    cargando,
    error: errorCarga,
    recargar,
  } = useDatos(
    () => (sesionActiva ? api.entrenamientos.obtener(id) : Promise.resolve(null)),
    `${id}|${sesionActiva}`
  )

  function limpiarAvisos() {
    setError('')
    setMensaje('')
  }

  async function responder(respuesta) {
    limpiarAvisos()
    setProcesando(true)
    try {
      const actualizado = await api.entrenamientos.responder(id, { jugadorId: sesion.id, respuesta })
      setEntrenamiento(actualizado)
      setMensaje(respuesta === 'Confirmado' ? 'Confirmaste tu asistencia.' : 'Avisaste que no podrás asistir.')
    } catch (err) {
      setError(err.message)
    } finally {
      setProcesando(false)
    }
  }

  function marcaDe(participante) {
    return marcas[participante.jugadorId] ?? participante.asistio ?? participante.respuesta === 'Confirmado'
  }

  async function guardarAsistencia() {
    limpiarAvisos()
    setProcesando(true)
    try {
      const registros = entrenamiento.participantes.map((p) => ({ jugadorId: p.jugadorId, asistio: marcaDe(p) }))
      const actualizado = await api.entrenamientos.registrarAsistencia(id, registros)
      setEntrenamiento(actualizado)
      setMarcas({})
      setMensaje('Asistencia guardada. El entrenamiento quedó como Realizado.')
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
          <p className="muted">Inicia sesión para ver el entrenamiento.</p>
          <Link to="/login" className="btn btn-gold">Iniciar sesión</Link>
        </div>
      </section>
    )
  }

  if (cargando) {
    return (
      <section className="container page">
        <Cargando texto="Cargando entrenamiento…" />
      </section>
    )
  }

  if (errorCarga || !entrenamiento) {
    return (
      <section className="container page">
        <div className="card">
          <MensajeError error={errorCarga} onReintentar={recargar} />
        </div>
        <Link to="/entrenamientos" className="volver">← Volver a entrenamientos</Link>
      </section>
    )
  }

  const ahora = new Date()
  const yaEmpezo = new Date(entrenamiento.fechaHora) <= ahora
  const puedeResponder = entrenamiento.estado === 'Programado' && !yaEmpezo
  const puedeRegistrar = entrenamiento.estado !== 'Cancelado' && yaEmpezo
  const miParticipacion = entrenamiento.participantes.find((p) => p.jugadorId === sesion.id)
  const pendientes = entrenamiento.convocados - entrenamiento.confirmados - entrenamiento.rechazados

  return (
    <section className="container page">
      <Link to="/entrenamientos" className="volver">← Volver a entrenamientos</Link>

      <div className="detalle-encabezado">
        <div>
          <h2 className="dashboard-title">{entrenamiento.titulo}</h2>
          <p className="muted">
            <span className="etiqueta">{entrenamiento.equipoEtiqueta}</span> {entrenamiento.equipoNombre} ·{' '}
            {formatearFechaHora(entrenamiento.fechaHora)} · {entrenamiento.duracionMinutos} min
          </p>
          {entrenamiento.notas && <p className="detalle-notas">{entrenamiento.notas}</p>}
        </div>
        <span className={`estado-tag estado-${entrenamiento.estado.toLowerCase()}`}>{entrenamiento.estado}</span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {mensaje && <div className="alert alert-ok">{mensaje}</div>}

      <div className="resumen">
        <div className="card resumen-item"><span>Convocados</span><strong>{entrenamiento.convocados}</strong></div>
        <div className="card resumen-item"><span>Confirmados</span><strong>{entrenamiento.confirmados}</strong></div>
        <div className="card resumen-item"><span>No asistirán</span><strong>{entrenamiento.rechazados}</strong></div>
        {entrenamiento.estado === 'Realizado' ? (
          <div className="card resumen-item"><span>Asistieron</span><strong>{entrenamiento.asistentes}</strong></div>
        ) : (
          <div className="card resumen-item"><span>Sin responder</span><strong>{pendientes}</strong></div>
        )}
      </div>

      {miParticipacion && puedeResponder && (
        <div className="card mi-respuesta">
          <div>
            <h3>Tu respuesta</h3>
            <p className="muted">
              Estado actual: <strong>{miParticipacion.respuesta}</strong>
            </p>
          </div>
          <div className="acciones">
            <button type="button" className="btn btn-gold" onClick={() => responder('Confirmado')} disabled={procesando || miParticipacion.respuesta === 'Confirmado'}>
              Asistiré
            </button>
            <button type="button" className="btn btn-danger" onClick={() => responder('Rechazado')} disabled={procesando || miParticipacion.respuesta === 'Rechazado'}>
              No podré asistir
            </button>
          </div>
        </div>
      )}

      <div className="card">
        <h3>Convocados</h3>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Posición</th>
                <th>Jugador</th>
                <th>Respuesta</th>
                <th>Asistencia</th>
              </tr>
            </thead>
            <tbody>
              {entrenamiento.participantes.map((p) => (
                <tr key={p.jugadorId}>
                  <td>{p.posicion ?? '—'}</td>
                  <td>
                    {p.nombre}
                    {p.jugadorId === sesion.id && <span className="tag-tu">Tú</span>}
                    <div className="muted">{p.riotId}</div>
                  </td>
                  <td><span className={`respuesta-tag respuesta-${p.respuesta.toLowerCase()}`}>{p.respuesta}</span></td>
                  <td>
                    {puedeRegistrar ? (
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={marcaDe(p)}
                          onChange={(e) => setMarcas({ ...marcas, [p.jugadorId]: e.target.checked })}
                        />
                        {marcaDe(p) ? 'Asistió' : 'Faltó'}
                      </label>
                    ) : p.asistio === null ? (
                      <span className="muted">—</span>
                    ) : p.asistio ? (
                      'Asistió'
                    ) : (
                      'Faltó'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {puedeRegistrar ? (
          <div className="acciones pie-tabla">
            <button type="button" className="btn btn-gold" onClick={guardarAsistencia} disabled={procesando}>
              {procesando ? 'Guardando…' : entrenamiento.estado === 'Realizado' ? 'Actualizar asistencia' : 'Guardar asistencia'}
            </button>
            <span className="note">Marca a quienes asistieron realmente. Por defecto se marcan los que confirmaron.</span>
          </div>
        ) : entrenamiento.estado === 'Programado' ? (
          <p className="note">La asistencia real se podrá registrar cuando empiece el entrenamiento.</p>
        ) : (
          <p className="note">Este entrenamiento fue cancelado: no se registra asistencia.</p>
        )}
      </div>
    </section>
  )
}

export default EntrenamientoDetalle