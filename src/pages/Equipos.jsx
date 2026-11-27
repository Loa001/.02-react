import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePlayer } from '../context/PlayerContext.js'
import { api } from '../services/api.js'
import { SERVIDORES, validarEquipo } from '../utils/validaciones.js'
import { useDatos } from '../hooks/useDatos.js'
import Cargando from '../components/estado/Cargando.jsx'
import EstadoVacio from '../components/estado/EstadoVacio.jsx'
import MensajeError from '../components/estado/MensajeError.jsx'

const FORMULARIO_VACIO = { nombre: '', etiqueta: '', region: '' }

function Equipos() {
  const { sesionActiva } = usePlayer()

  const {
    datos: listaEquipos,
    setDatos: setEquipos,
    cargando,
    error: errorCarga,
    recargar,
  } = useDatos(() => (sesionActiva ? api.equipos.listar() : Promise.resolve([])), String(sesionActiva))
  const equipos = listaEquipos ?? []

  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const [datos, setDatos] = useState(FORMULARIO_VACIO)
  const [errores, setErrores] = useState({})
  const [editandoId, setEditandoId] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [porEliminar, setPorEliminar] = useState(null)

  function limpiarAvisos() {
    setError('')
    setMensaje('')
  }

  function limpiarFormulario() {
    setDatos(FORMULARIO_VACIO)
    setErrores({})
    setEditandoId(null)
  }

  function manejarCambio(evento) {
    const { name, value } = evento.target
    setDatos({ ...datos, [name]: value })
  }

  function empezarEdicion(equipo) {
    limpiarAvisos()
    setPorEliminar(null)
    setErrores({})
    setEditandoId(equipo.id)
    setDatos({ nombre: equipo.nombre, etiqueta: equipo.etiqueta, region: equipo.region })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function manejarEnvio(evento) {
    evento.preventDefault()
    limpiarAvisos()

    const nuevosErrores = validarEquipo(datos)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    const equipo = {
      nombre: datos.nombre.trim(),
      etiqueta: datos.etiqueta.trim().toUpperCase(),
      region: datos.region,
    }

    setGuardando(true)
    try {
      if (editandoId) {
        const actualizado = await api.equipos.actualizar(editandoId, equipo)
        setEquipos(
          equipos.map((e) =>
            e.id === editandoId
              ? { ...actualizado, totalIntegrantes: actualizado.integrantes.length }
              : e
          )
        )
        setMensaje(`Se actualizó el equipo ${actualizado.nombre}.`)
      } else {
        const creado = await api.equipos.crear(equipo)
        setEquipos([{ ...creado, totalIntegrantes: 0 }, ...equipos])
        setMensaje(`Se creó el equipo ${creado.nombre}.`)
      }
      limpiarFormulario()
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

  async function eliminar(id) {
    limpiarAvisos()
    try {
      await api.equipos.eliminar(id)
      setEquipos(equipos.filter((e) => e.id !== id))
      setPorEliminar(null)
      if (editandoId === id) limpiarFormulario()
      setMensaje('Equipo eliminado correctamente.')
    } catch (err) {
      setError(err.message)
    }
  }

  if (!sesionActiva) {
    return (
      <section className="container page">
        <div className="card form-card success-card">
          <h2>No has iniciado sesión</h2>
          <p className="muted">Inicia sesión para gestionar los equipos.</p>
          <Link to="/login" className="btn btn-gold">Iniciar sesión</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="container page">
      <p className="muted">Gestión</p>
      <h2 className="dashboard-title">Equipos</h2>

      {error && <div className="alert alert-error">{error}</div>}
      {mensaje && <div className="alert alert-ok">{mensaje}</div>}

      <div className="equipos-layout">
        <div className="card">
          <h3>{editandoId ? 'Editar equipo' : 'Nuevo equipo'}</h3>

          <form onSubmit={manejarEnvio} noValidate>
            <div className="field">
              <label htmlFor="nombre">Nombre del equipo</label>
              <input id="nombre" name="nombre" value={datos.nombre} onChange={manejarCambio} placeholder="Ej.: Lobos del Rift" maxLength={30} />
              {errores.nombre && <span className="error">{errores.nombre}</span>}
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="etiqueta">Etiqueta</label>
                <input id="etiqueta" name="etiqueta" value={datos.etiqueta} onChange={manejarCambio} placeholder="Ej.: LDR" maxLength={5} />
                {errores.etiqueta && <span className="error">{errores.etiqueta}</span>}
              </div>

              <div className="field">
                <label htmlFor="region">Región</label>
                <select id="region" name="region" value={datos.region} onChange={manejarCambio}>
                  <option value="">Selecciona…</option>
                  {SERVIDORES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {errores.region && <span className="error">{errores.region}</span>}
              </div>
            </div>

            <div className="acciones">
              <button type="submit" className="btn btn-gold" disabled={guardando}>
                {guardando ? 'Guardando…' : editandoId ? 'Guardar cambios' : 'Crear equipo'}
              </button>
              {editandoId && (
                <button type="button" className="btn btn-outline" onClick={limpiarFormulario} disabled={guardando}>
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card">
          <h3>Equipos registrados</h3>

          {cargando ? (
            <Cargando texto="Cargando equipos…" />
          ) : errorCarga ? (
            <MensajeError error={errorCarga} onReintentar={recargar} />
          ) : equipos.length === 0 ? (
            <EstadoVacio
              titulo="Todavía no hay equipos"
              descripcion="Crea el primero con el formulario de la izquierda."
            />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Equipo</th>
                    <th>Región</th>
                    <th>Integrantes</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {equipos.map((e) => (
                    <tr key={e.id} className={editandoId === e.id ? 'fila-edicion' : undefined}>
                      <td>
                        <span className="etiqueta">{e.etiqueta}</span> {e.nombre}
                      </td>
                      <td>{e.region}</td>
                      <td>{e.totalIntegrantes} / 5</td>
                      <td className="acciones">
                        {porEliminar === e.id ? (
                          <>
                            <span className="muted">¿Eliminar?</span>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => eliminar(e.id)}>Sí</button>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setPorEliminar(null)}>No</button>
                          </>
                        ) : (
                          <>
                            <Link to={`/equipos/${e.id}`} className="btn btn-gold btn-sm">Plantilla</Link>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => empezarEdicion(e)}>Editar</button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => setPorEliminar(e.id)}>Eliminar</button>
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

export default Equipos