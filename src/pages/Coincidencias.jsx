import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { usePlayer } from '../context/PlayerContext.js'
import { api } from '../services/api.js'
import { useDatos } from '../hooks/useDatos.js'
import { DIAS, claveFranja, formatearHora, proximaFecha, utcALocal } from '../utils/horario.js'
import { aValorLocal } from '../utils/formato.js'
import { DURACIONES } from '../utils/validaciones.js'
import GrillaSemanal from '../components/GrillaSemanal.jsx'
import Cargando from '../components/estado/Cargando.jsx'
import EstadoVacio from '../components/estado/EstadoVacio.jsx'
import MensajeError from '../components/estado/MensajeError.jsx'

function duracionSugerida(horas) {
  const minutos = Math.min(horas * 60, DURACIONES.at(-1))
  return [...DURACIONES].reverse().find((d) => d <= minutos) ?? DURACIONES[0]
}

function Coincidencias() {
  const { sesionActiva } = usePlayer()
  const navigate = useNavigate()
  const [busqueda, setBusqueda] = useSearchParams()
  const equipoId = busqueda.get('equipo') ?? ''

  const { datos: listaEquipos } = useDatos(
    () => (sesionActiva ? api.equipos.listar() : Promise.resolve([])),
    String(sesionActiva)
  )
  const equipos = (listaEquipos ?? []).filter((e) => e.totalIntegrantes > 0)

  const { datos: resultado, cargando, error, recargar } = useDatos(
    () => (sesionActiva && equipoId ? api.disponibilidad.coincidencias(equipoId) : Promise.resolve(null)),
    `${sesionActiva}|${equipoId}`
  )

  const mapa = new Map()
  for (const franja of resultado?.franjas ?? []) {
    const local = utcALocal(franja)
    mapa.set(claveFranja(local.dia, local.hora), franja)
  }

  const ventanas = (resultado?.ventanas ?? []).map((ventana) => {
    const inicio = utcALocal({ dia: ventana.dia, hora: ventana.horaInicio })
    return { ...ventana, diaLocal: inicio.dia, horaLocal: inicio.hora }
  })

  function programar(ventana) {
    navigate('/entrenamientos', {
      state: {
        sugerencia: {
          equipoId: String(equipoId),
          fechaHora: aValorLocal(proximaFecha(ventana.diaLocal, ventana.horaLocal)),
          duracionMinutos: String(duracionSugerida(ventana.horas)),
        },
      },
    })
  }

  if (!sesionActiva) {
    return (
      <section className="container page">
        <div className="card form-card success-card">
          <h2>No has iniciado sesión</h2>
          <p className="muted">Inicia sesión para ver las coincidencias de horario.</p>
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
          <h2 className="dashboard-title">Coincidencias de horario</h2>
        </div>
        <div className="filtros">
          <select value={equipoId} onChange={(e) => setBusqueda(e.target.value ? { equipo: e.target.value } : {})} aria-label="Equipo">
            <option value="">Elige un equipo…</option>
            {equipos.map((e) => <option key={e.id} value={e.id}>[{e.etiqueta}] {e.nombre}</option>)}
          </select>
          <Link to="/disponibilidad" className="btn btn-outline btn-sm">Mi disponibilidad</Link>
        </div>
      </div>

      {!equipoId ? (
        <div className="card">
          <EstadoVacio titulo="Elige un equipo" descripcion="Verás en qué horas coinciden sus integrantes y las mejores ventanas para entrenar." />
        </div>
      ) : cargando ? (
        <Cargando texto="Calculando coincidencias…" />
      ) : error ? (
        <div className="card"><MensajeError error={error} onReintentar={recargar} /></div>
      ) : (
        <>
          {resultado.sinDisponibilidad.length > 0 && (
            <div className="alert alert-aviso">
              Aún no registran disponibilidad: <strong>{resultado.sinDisponibilidad.join(', ')}</strong>. Las coincidencias
              mejorarán cuando lo hagan.
            </div>
          )}

          <div className="coincidencias-layout">
            <div className="card">
              <h3>Mejores horarios</h3>
              {ventanas.length === 0 ? (
                <p className="muted">Ningún integrante ha registrado disponibilidad todavía.</p>
              ) : (
                <>
                  <p className="muted instrucciones">
                    {resultado.maximo === resultado.totalIntegrantes
                      ? `Horas en las que pueden los ${resultado.totalIntegrantes} integrantes.`
                      : `Nadie coincide con todos; estas son las horas con más integrantes (${resultado.maximo} de ${resultado.totalIntegrantes}).`}
                  </p>
                  <ul className="lista-proximos">
                    {ventanas.map((v) => (
                      <li key={`${v.dia}-${v.horaInicio}`}>
                        <div>
                          <strong>{DIAS[v.diaLocal]}</strong>
                          <span className="muted">
                            {' '}
                            {formatearHora(v.horaLocal)} – {formatearHora(v.horaLocal + v.horas)} · {v.horas} h ·{' '}
                            {v.disponibles}/{resultado.totalIntegrantes} jugadores
                          </span>
                        </div>
                        <button type="button" className="btn btn-gold btn-sm" onClick={() => programar(v)}>
                          Programar
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            <div className="card">
              <h3>Mapa de la semana</h3>
              <p className="muted instrucciones">
                Cada número indica cuántos integrantes pueden a esa hora. Pasa el mouse para ver quiénes. En dorado: todo el
                equipo.
              </p>
              <GrillaSemanal modo="mapa" mapa={mapa} total={resultado.totalIntegrantes} />
            </div>
          </div>
        </>
      )}
    </section>
  )
}

export default Coincidencias