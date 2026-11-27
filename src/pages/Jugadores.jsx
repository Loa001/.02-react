import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { usePlayer } from '../context/PlayerContext.js'
import { api } from '../services/api.js'
import { POSICIONES, SERVIDORES, validarJugador } from '../utils/validaciones.js'
import { useDatos } from '../hooks/useDatos.js'
import Cargando from '../components/estado/Cargando.jsx'
import EstadoVacio from '../components/estado/EstadoVacio.jsx'
import MensajeError from '../components/estado/MensajeError.jsx'

function Jugadores() {
  const { jugador: sesion, sesionActiva, actualizarSesion, cerrarSesion } = usePlayer()
  const navigate = useNavigate()

  const {
    datos: listaJugadores,
    setDatos: setJugadores,
    cargando,
    error: errorCarga,
    recargar,
  } = useDatos(() => (sesionActiva ? api.jugadores.listar() : Promise.resolve([])), String(sesionActiva))
  const jugadores = listaJugadores ?? []

  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const [editandoId, setEditandoId] = useState(null)
  const [datos, setDatos] = useState({})
  const [errores, setErrores] = useState({})
  const [guardando, setGuardando] = useState(false)
  const [porEliminar, setPorEliminar] = useState(null)  

  function limpiarAvisos() {
    setError('')
    setMensaje('')
  }

  function empezarEdicion(jugador) {
    limpiarAvisos()
    setPorEliminar(null)
    setErrores({})
    setEditandoId(jugador.id)
    setDatos({
      nombre: jugador.nombre,
      riotId: jugador.riotId,
      posicion: jugador.posicion,
      servidor: jugador.servidor,
    })
  }

  function cancelarEdicion() {
    setEditandoId(null)
    setErrores({})
  }

  function manejarCambio(evento) {
    const { name, value } = evento.target
    setDatos({ ...datos, [name]: value })
  }

  async function guardar(id) {
    limpiarAvisos()
    const nuevosErrores = validarJugador(datos)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    setGuardando(true)
    try {
      const actualizado = await api.jugadores.actualizar(id, {
        ...datos,
        nombre: datos.nombre.trim(),
        riotId: datos.riotId.trim(),
      })
      setJugadores(jugadores.map((j) => (j.id === id ? actualizado : j)))
      if (sesion.id === id) actualizarSesion(actualizado)
      setEditandoId(null)
      setMensaje(`Se actualizaron los datos de ${actualizado.riotId}.`)
    } catch (err) {
      if (err.errores) {
        setErrores(err.errores)
      } else if (err.estado === 409) {
        setErrores({ riotId: err.message })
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
      await api.jugadores.eliminar(id)
      setPorEliminar(null)

      if (sesion.id === id) {
        cerrarSesion()
        navigate('/')
        return
      }

      setJugadores(jugadores.filter((j) => j.id !== id))
      setMensaje('Jugador eliminado correctamente.')
    } catch (err) {
      setError(err.message)
    }
  }

  if (!sesionActiva) {
    return (
      <section className="container page">
        <div className="card form-card success-card">
          <h2>No has iniciado sesión</h2>
          <p className="muted">Inicia sesión para gestionar los jugadores.</p>
          <Link to="/login" className="btn btn-gold">Iniciar sesión</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="container page">
      <p className="muted">Gestión</p>
      <h2 className="dashboard-title">Jugadores registrados</h2>

      {error && <div className="alert alert-error">{error}</div>}
      {mensaje && <div className="alert alert-ok">{mensaje}</div>}

      <div className="card">
        {cargando ? (
          <Cargando texto="Cargando jugadores…" />
        ) : errorCarga ? (
          <MensajeError error={errorCarga} onReintentar={recargar} />
        ) : jugadores.length === 0 ? (
          <EstadoVacio
            titulo="Todavía no hay jugadores"
            descripcion="Cuando alguien se registre en RiftSchedule aparecerá en esta tabla."
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Riot ID</th>
                  <th>Posición</th>
                  <th>Servidor</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {jugadores.map((j) =>
                  editandoId === j.id ? (
                    <tr key={j.id} className="fila-edicion">
                      <td>
                        <input name="nombre" value={datos.nombre} onChange={manejarCambio} maxLength={30} />
                        {errores.nombre && <span className="error">{errores.nombre}</span>}
                      </td>
                      <td>
                        <input name="riotId" value={datos.riotId} onChange={manejarCambio} />
                        {errores.riotId && <span className="error">{errores.riotId}</span>}
                      </td>
                      <td>
                        <select name="posicion" value={datos.posicion} onChange={manejarCambio}>
                          {POSICIONES.map((p) => <option key={p} value={p}>{p}</option>)}
                        </select>
                        {errores.posicion && <span className="error">{errores.posicion}</span>}
                      </td>
                      <td>
                        <select name="servidor" value={datos.servidor} onChange={manejarCambio}>
                          {SERVIDORES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                        {errores.servidor && <span className="error">{errores.servidor}</span>}
                      </td>
                      <td className="acciones">
                        <button type="button" className="btn btn-gold btn-sm" onClick={() => guardar(j.id)} disabled={guardando}>
                          {guardando ? 'Guardando…' : 'Guardar'}
                        </button>
                        <button type="button" className="btn btn-outline btn-sm" onClick={cancelarEdicion} disabled={guardando}>
                          Cancelar
                        </button>
                      </td>
                    </tr>
                  ) : (
                    <tr key={j.id}>
                      <td>
                        {j.nombre}
                        {sesion.id === j.id && <span className="tag-tu">Tú</span>}
                      </td>
                      <td>{j.riotId}</td>
                      <td>{j.posicion}</td>
                      <td>{j.servidor}</td>
                      <td className="acciones">
                        {porEliminar === j.id ? (
                          <>
                            <span className="muted">¿Eliminar?</span>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => eliminar(j.id)}>Sí</button>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setPorEliminar(null)}>No</button>
                          </>
                        ) : (
                          <>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => empezarEdicion(j)}>Editar</button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => setPorEliminar(j.id)}>Eliminar</button>
                          </>
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

export default Jugadores