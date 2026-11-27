import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePlayer } from '../context/PlayerContext.js'
import { api } from '../services/api.js'
import { useDatos } from '../hooks/useDatos.js'
import { claveFranja, localAUtc, utcALocal } from '../utils/horario.js'
import GrillaSemanal from '../components/GrillaSemanal.jsx'
import Cargando from '../components/estado/Cargando.jsx'
import MensajeError from '../components/estado/MensajeError.jsx'

function aClavesLocales(franjasUtc) {
  return new Set(
    franjasUtc.map((franja) => {
      const local = utcALocal(franja)
      return claveFranja(local.dia, local.hora)
    })
  )
}

function aFranjasUtc(claves) {
  return [...claves].map((clave) => {
    const [dia, hora] = clave.split('-').map(Number)
    return localAUtc({ dia, hora })
  })
}

function Disponibilidad() {
  const { jugador, sesionActiva } = usePlayer()
  const [editada, setEditada] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const { datos: guardadas, setDatos: setGuardadas, cargando, error: errorCarga, recargar } = useDatos(
    () => (sesionActiva ? api.disponibilidad.obtener(jugador.id) : Promise.resolve([])),
    `${sesionActiva}|${jugador?.id}`
  )

  const inicial = aClavesLocales(guardadas ?? [])
  const seleccion = editada ?? inicial
  const hayCambios = editada !== null

  function cambiar(nueva) {
    setMensaje('')
    setEditada(nueva)
  }

  async function guardar() {
    setError('')
    setMensaje('')
    setGuardando(true)
    try {
      const resultado = await api.disponibilidad.guardar(jugador.id, aFranjasUtc(seleccion))
      setGuardadas(resultado)
      setEditada(null)
      setMensaje(`Disponibilidad guardada: ${resultado.length} hora(s) por semana.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  if (!sesionActiva) {
    return (
      <section className="container page">
        <div className="card form-card success-card">
          <h2>No has iniciado sesión</h2>
          <p className="muted">Inicia sesión para registrar tu disponibilidad.</p>
          <Link to="/login" className="btn btn-gold">Iniciar sesión</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="container page">
      <div className="encabezado-lista">
        <div>
          <p className="muted">Organización</p>
          <h2 className="dashboard-title">Mi disponibilidad</h2>
        </div>
        <Link to="/coincidencias" className="btn btn-outline">Ver coincidencias del equipo</Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {mensaje && <div className="alert alert-ok">{mensaje}</div>}

      <div className="card">
        {cargando ? (
          <Cargando texto="Cargando tu disponibilidad…" />
        ) : errorCarga ? (
          <MensajeError error={errorCarga} onReintentar={recargar} />
        ) : (
          <>
            <p className="muted instrucciones">
              Haz clic o arrastra sobre las horas en las que <strong>sueles poder entrenar</strong> cada semana. Los
              horarios se muestran en tu hora local.
            </p>

            <GrillaSemanal modo="editar" seleccion={seleccion} onCambiar={cambiar} />

            <div className="acciones pie-tabla">
              <button type="button" className="btn btn-gold" onClick={guardar} disabled={guardando || !hayCambios}>
                {guardando ? 'Guardando…' : 'Guardar disponibilidad'}
              </button>
              {hayCambios && (
                <button type="button" className="btn btn-outline" onClick={() => setEditada(null)} disabled={guardando}>
                  Descartar cambios
                </button>
              )}
              <button type="button" className="btn btn-outline" onClick={() => cambiar(new Set())} disabled={guardando || seleccion.size === 0}>
                Limpiar todo
              </button>
              <span className="note">{seleccion.size} hora(s) marcada(s) por semana{hayCambios ? ' · cambios sin guardar' : ''}</span>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default Disponibilidad