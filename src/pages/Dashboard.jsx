import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePlayer } from '../context/PlayerContext.js'
import { api } from '../services/api.js'
import { useDatos } from '../hooks/useDatos.js'
import { formatearFechaHora } from '../utils/formato.js'
import RangoRiot from '../components/RangoRiot.jsx'
import BarraPorcentaje from '../components/BarraPorcentaje.jsx'
import Cargando from '../components/estado/Cargando.jsx'
import EstadoVacio from '../components/estado/EstadoVacio.jsx'
import MensajeError from '../components/estado/MensajeError.jsx'

function Indicador({ titulo, valor, detalle }) {
  return (
    <div className="card indicador">
      <span className="indicador-titulo">{titulo}</span>
      <strong className="indicador-valor">{valor}</strong>
      {detalle && <span className="muted indicador-detalle">{detalle}</span>}
    </div>
  )
}

function Dashboard() {
  const { jugador, sesionActiva } = usePlayer()
  const [equipoId, setEquipoId] = useState('')

  const { datos: listaEquipos } = useDatos(
    () => (sesionActiva ? api.equipos.listar() : Promise.resolve([])),
    String(sesionActiva)
  )
  const equipos = listaEquipos ?? []

  const {
    datos: estadisticas,
    cargando,
    error,
    recargar,
  } = useDatos(
    () => (sesionActiva ? api.estadisticas.resumen({ equipoId, sesionId: jugador.id }) : Promise.resolve(null)),
    `${sesionActiva}|${equipoId}`
  )

  if (!jugador || !sesionActiva) {
    return (
      <section className="container page">
        <div className="card form-card success-card">
          <h2>No has iniciado sesión</h2>
          <p className="muted">Inicia sesión o regístrate para ver tu panel.</p>
          <div className="hero-actions" style={{ justifyContent: 'center' }}>
            <Link to="/login" className="btn btn-outline">Iniciar sesión</Link>
            <Link to="/registro" className="btn btn-gold">Registrarme</Link>
          </div>
        </div>
      </section>
    )
  }

  const miAsistencia = estadisticas?.porJugador.find((j) => j.jugadorId === jugador.id)

  return (
    <section className="container page">
      <div className="encabezado-lista">
        <div>
          <p className="muted">Panel principal</p>
          <h2 className="dashboard-title">
            ¡Bienvenido, <span className="gold">{jugador.nombre}</span>!
          </h2>
        </div>
        <div className="filtros">
          <select value={equipoId} onChange={(e) => setEquipoId(e.target.value)} aria-label="Equipo del panel">
            <option value="">Todos los equipos</option>
            {equipos.map((e) => <option key={e.id} value={e.id}>[{e.etiqueta}] {e.nombre}</option>)}
          </select>
        </div>
      </div>

      {cargando && !estadisticas ? (
        <Cargando texto="Calculando indicadores…" />
      ) : error ? (
        <div className="card"><MensajeError error={error} onReintentar={recargar} /></div>
      ) : (
        <>
          <div className="indicadores">
            <Indicador titulo="Jugadores" valor={estadisticas.totales.jugadores} detalle="registrados" />
            <Indicador titulo="Equipos" valor={estadisticas.totales.equipos} detalle="registrados" />
            <Indicador titulo="Próximos" valor={estadisticas.totales.programados} detalle="entrenamientos programados" />
            <Indicador titulo="Realizados" valor={estadisticas.totales.realizados} detalle={`${estadisticas.totales.cancelados} cancelado(s)`} />
            <Indicador
              titulo="Asistencia"
              valor={estadisticas.asistencia.porcentaje === null ? '—' : `${estadisticas.asistencia.porcentaje}%`}
              detalle={
                estadisticas.asistencia.sesiones === 0
                  ? 'sin asistencias registradas'
                  : `${estadisticas.asistencia.asistencias} de ${estadisticas.asistencia.sesiones} convocatorias`
              }
            />
          </div>

          {estadisticas.totales.sinRegistrar > 0 && (
            <div className="alert alert-aviso">
              Hay {estadisticas.totales.sinRegistrar} entrenamiento(s) que ya comenzaron y aún no tienen la asistencia
              registrada. <Link to="/entrenamientos">Ir a entrenamientos</Link>
            </div>
          )}

          <div className="dashboard-grid">
            <div className="columna">
              <div className="card">
                <h3>Mi perfil</h3>
                <dl className="profile-data">
                  <div><dt>Riot ID</dt><dd>{jugador.riotId}</dd></div>
                  <div><dt>Posición</dt><dd>{jugador.posicion}</dd></div>
                  <div><dt>Servidor</dt><dd>{jugador.servidor}</dd></div>
                </dl>
                <RangoRiot jugadorId={jugador.id} />
              </div>

              <div className="card">
                <h3>Mi asistencia</h3>
                {miAsistencia ? (
                  <BarraPorcentaje
                    etiqueta="Entrenamientos a los que asistí"
                    porcentaje={miAsistencia.porcentaje}
                    detalle={`${miAsistencia.asistencias} asistencia(s) y ${miAsistencia.ausencias} ausencia(s)`}
                  />
                ) : (
                  <p className="muted">Todavía no tienes entrenamientos realizados con asistencia registrada.</p>
                )}
              </div>
            </div>

            <div className="columna">
              <div className="card">
                <div className="encabezado-lista">
                  <h3>Próximos entrenamientos</h3>
                  <Link to="/entrenamientos" className="btn btn-outline btn-sm">Ver todos</Link>
                </div>
                {estadisticas.proximos.length === 0 ? (
                  <EstadoVacio titulo="Sin entrenamientos próximos" descripcion="Cuando se programe uno aparecerá aquí.">
                    <Link to="/entrenamientos" className="btn btn-gold btn-sm">Programar</Link>
                  </EstadoVacio>
                ) : (
                  <ul className="lista-proximos">
                    {estadisticas.proximos.map((p) => (
                      <li key={p.id}>
                        <Link to={`/entrenamientos/${p.id}`}>
                          <strong>{p.titulo}</strong>
                          <span className="muted">
                            <span className="etiqueta">{p.equipoEtiqueta}</span> {formatearFechaHora(p.fechaHora)}
                          </span>
                        </Link>
                        {p.miRespuesta && (
                          <span className={`respuesta-tag respuesta-${p.miRespuesta.toLowerCase()}`}>
                            {p.miRespuesta === 'Pendiente' ? 'Responder' : p.miRespuesta}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="card">
                <h3>Asistencia por jugador</h3>
                {estadisticas.porJugador.length === 0 ? (
                  <p className="muted">Aún no hay asistencias registradas para calcular este indicador.</p>
                ) : (
                  <div className="barras">
                    {estadisticas.porJugador.map((j) => (
                      <BarraPorcentaje
                        key={j.jugadorId}
                        etiqueta={j.nombre}
                        porcentaje={j.porcentaje}
                        detalle={`${j.asistencias}/${j.sesiones} sesiones`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="card">
                <h3>Asistencia por equipo</h3>
                {estadisticas.porEquipo.length === 0 ? (
                  <p className="muted">Aún no hay entrenamientos realizados.</p>
                ) : (
                  <div className="barras">
                    {estadisticas.porEquipo.map((e) => (
                      <BarraPorcentaje
                        key={e.equipoId}
                        etiqueta={`[${e.etiqueta}] ${e.nombre}`}
                        porcentaje={e.porcentaje}
                        detalle={`${e.realizados} entrenamiento(s) realizado(s)`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <p className="note formula">
            Asistencia = asistencias ÷ (asistencias + ausencias) × 100. Solo se cuentan los entrenamientos realizados
            con asistencia registrada; los programados y cancelados no afectan el porcentaje.
          </p>
        </>
      )}
    </section>
  )
}

export default Dashboard