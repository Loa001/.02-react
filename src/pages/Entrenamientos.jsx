import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { usePlayer } from '../context/PlayerContext.js'
import { api } from '../services/api.js'
import { useDatos } from '../hooks/useDatos.js'
import { DURACIONES, validarEntrenamiento } from '../utils/validaciones.js'
import { aValorLocal, formatearFechaHora } from '../utils/formato.js'
import Cargando from '../components/estado/Cargando.jsx'
import EstadoVacio from '../components/estado/EstadoVacio.jsx'
import MensajeError from '../components/estado/MensajeError.jsx'

const ESTADOS = ['Programado', 'Realizado', 'Cancelado']
const FORMULARIO_VACIO = { equipoId: '', titulo: '', fechaHora: '', duracionMinutos: '60', notas: '' }
const FILTROS_VACIOS = { equipoId: '', estado: '' }

function Entrenamientos() {
  const { sesionActiva } = usePlayer()
  const location = useLocation()
  const sugerencia = location.state?.sugerencia

  const [filtros, setFiltros] = useState(FILTROS_VACIOS)
  const [datos, setDatos] = useState({ ...FORMULARIO_VACIO, ...sugerencia })
  const [errores, setErrores] = useState({})
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState(
    sugerencia ? 'Se completó el formulario con el horario sugerido. Escribe un título y programa.' : ''
  )
  const [porConfirmar, setPorConfirmar] = useState(null)

  const { datos: listaEquipos } = useDatos(
    () => (sesionActiva ? api.equipos.listar() : Promise.resolve([])),
    String(sesionActiva)
  )
  const equipos = listaEquipos ?? []

  const {
    datos: listaEntrenamientos,
    cargando,
    error: errorCarga,
    recargar,
  } = useDatos(
    () => (sesionActiva ? api.entrenamientos.listar(filtros) : Promise.resolve([])),
    `${sesionActiva}|${JSON.stringify(filtros)}`
  )
  const entrenamientos = listaEntrenamientos ?? []

  function limpiarAvisos() {
    setError('')
    setMensaje('')
  }

  function manejarCambio(evento) {
    const { name, value } = evento.target
    setDatos({ ...datos, [name]: value })
  }

  function manejarFiltro(evento) {
    const { name, value } = evento.target
    setFiltros({ ...filtros, [name]: value })
  }

  async function manejarEnvio(evento) {
    evento.preventDefault()
    limpiarAvisos()

    const nuevosErrores = validarEntrenamiento(datos)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    setGuardando(true)
    try {
      const creado = await api.entrenamientos.programar({
        equipoId: Number(datos.equipoId),
        titulo: datos.titulo.trim(),
        fechaHora: new Date(datos.fechaHora).toISOString(),
        duracionMinutos: Number(datos.duracionMinutos),
        notas: datos.notas.trim(),
      })
      setDatos(FORMULARIO_VACIO)
      setMensaje(`Se programó «${creado.titulo}» y se convocó a ${creado.convocados} jugador(es).`)
      recargar()
    } catch (err) {
      if (err.errores) {
        setErrores(err.errores)
      } else {
        setError(err.message)
      }
    } finally {
      setGuardando(false)
    }
  }

  async function ejecutarAccion(entrenamiento) {
    limpiarAvisos()
    const { accion, id } = porConfirmar
    setPorConfirmar(null)

    try {
      if (accion === 'cancelar') {
        await api.entrenamientos.cancelar(id)
        setMensaje(`Se canceló «${entrenamiento.titulo}».`)
      } else {
        await api.entrenamientos.eliminar(id)
        setMensaje(`Se eliminó «${entrenamiento.titulo}».`)
      }
      recargar()
    } catch (err) {
      setError(err.message)
    }
  }

  if (!sesionActiva) {
    return (
      <section className="container page">
        <div className="card form-card success-card">
          <h2>No has iniciado sesión</h2>
          <p className="muted">Inicia sesión para ver los entrenamientos.</p>
          <Link to="/login" className="btn btn-gold">Iniciar sesión</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="container page">
      <p className="muted">Organización</p>
      <h2 className="dashboard-title">Entrenamientos</h2>

      {error && <div className="alert alert-error">{error}</div>}
      {mensaje && <div className="alert alert-ok">{mensaje}</div>}

      <div className="equipos-layout">
        <div className="card">
          <h3>Programar entrenamiento</h3>

          <form onSubmit={manejarEnvio} noValidate>
            <div className="field">
              <label htmlFor="equipoId">Equipo</label>
              <select id="equipoId" name="equipoId" value={datos.equipoId} onChange={manejarCambio}>
                <option value="">Selecciona…</option>
                {equipos.map((e) => (
                  <option key={e.id} value={e.id} disabled={e.totalIntegrantes === 0}>
                    [{e.etiqueta}] {e.nombre}
                    {e.totalIntegrantes === 0 ? ' — sin integrantes' : ` — ${e.totalIntegrantes} integrante(s)`}
                  </option>
                ))}
              </select>
              {errores.equipoId && <span className="error">{errores.equipoId}</span>}
            </div>

            <div className="field">
              <label htmlFor="titulo">Título</label>
              <input id="titulo" name="titulo" value={datos.titulo} onChange={manejarCambio} placeholder="Ej.: Scrims vs. equipo invitado" maxLength={60} />
              {errores.titulo && <span className="error">{errores.titulo}</span>}
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="fechaHora">Fecha y hora</label>
                <input
                  id="fechaHora"
                  name="fechaHora"
                  type="datetime-local"
                  value={datos.fechaHora}
                  min={aValorLocal(new Date())}
                  onChange={manejarCambio}
                />
                {errores.fechaHora && <span className="error">{errores.fechaHora}</span>}
              </div>

              <div className="field">
                <label htmlFor="duracionMinutos">Duración</label>
                <select id="duracionMinutos" name="duracionMinutos" value={datos.duracionMinutos} onChange={manejarCambio}>
                  {DURACIONES.map((d) => <option key={d} value={d}>{d} min</option>)}
                </select>
                {errores.duracionMinutos && <span className="error">{errores.duracionMinutos}</span>}
              </div>
            </div>

            <div className="field">
              <label htmlFor="notas">Notas (opcional)</label>
              <textarea id="notas" name="notas" value={datos.notas} onChange={manejarCambio} rows={3} maxLength={200} placeholder="Ej.: practicar composiciones de early game" />
              {errores.notas && <span className="error">{errores.notas}</span>}
            </div>

            <button type="submit" className="btn btn-gold btn-full" disabled={guardando}>
              {guardando ? 'Programando…' : 'Programar'}
            </button>
            <p className="note">Se convoca automáticamente a todos los integrantes actuales del equipo.</p>
          </form>
        </div>

        <div className="card">
          <div className="encabezado-lista">
            <h3>Sesiones</h3>
            <div className="filtros">
              <select name="equipoId" value={filtros.equipoId} onChange={manejarFiltro} aria-label="Filtrar por equipo">
                <option value="">Todos los equipos</option>
                {equipos.map((e) => <option key={e.id} value={e.id}>[{e.etiqueta}] {e.nombre}</option>)}
              </select>
              <select name="estado" value={filtros.estado} onChange={manejarFiltro} aria-label="Filtrar por estado">
                <option value="">Todos los estados</option>
                {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
          </div>

          {cargando ? (
            <Cargando texto="Cargando entrenamientos…" />
          ) : errorCarga ? (
            <MensajeError error={errorCarga} onReintentar={recargar} />
          ) : entrenamientos.length === 0 ? (
            <EstadoVacio
              titulo="No hay entrenamientos"
              descripcion={
                filtros.equipoId || filtros.estado
                  ? 'Ningún entrenamiento coincide con los filtros elegidos.'
                  : 'Programa el primero con el formulario.'
              }
            >
              {(filtros.equipoId || filtros.estado) && (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setFiltros(FILTROS_VACIOS)}>
                  Quitar filtros
                </button>
              )}
            </EstadoVacio>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Entrenamiento</th>
                    <th>Estado</th>
                    <th>Respuestas</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {entrenamientos.map((en) => (
                    <tr key={en.id}>
                      <td>{formatearFechaHora(en.fechaHora)}</td>
                      <td>
                        <strong>{en.titulo}</strong>
                        <div className="muted">
                          <span className="etiqueta">{en.equipoEtiqueta}</span> {en.equipoNombre} · {en.duracionMinutos} min
                        </div>
                      </td>
                      <td><span className={`estado-tag estado-${en.estado.toLowerCase()}`}>{en.estado}</span></td>
                      <td>
                        {en.estado === 'Realizado'
                          ? `${en.asistentes}/${en.convocados} asistieron`
                          : `${en.confirmados}/${en.convocados} confirmados`}
                      </td>
                      <td className="acciones">
                        {porConfirmar?.id === en.id ? (
                          <>
                            <span className="muted">¿{porConfirmar.accion === 'cancelar' ? 'Cancelar' : 'Eliminar'}?</span>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => ejecutarAccion(en)}>Sí</button>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setPorConfirmar(null)}>No</button>
                          </>
                        ) : (
                          <>
                            <Link to={`/entrenamientos/${en.id}`} className="btn btn-gold btn-sm">Ver</Link>
                            {en.estado === 'Programado' && (
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => setPorConfirmar({ id: en.id, accion: 'cancelar' })}>
                                Cancelar
                              </button>
                            )}
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => setPorConfirmar({ id: en.id, accion: 'eliminar' })}>
                              Eliminar
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Entrenamientos