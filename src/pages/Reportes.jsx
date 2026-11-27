import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePlayer } from '../context/PlayerContext.js'
import { api } from '../services/api.js'
import { useDatos } from '../hooks/useDatos.js'
import { formatearFechaHora } from '../utils/formato.js'
import { descargarCsv, generarCsv } from '../utils/csv.js'
import Cargando from '../components/estado/Cargando.jsx'
import EstadoVacio from '../components/estado/EstadoVacio.jsx'
import MensajeError from '../components/estado/MensajeError.jsx'

const PESTANAS = [
  { id: 'jugadores', titulo: 'Jugadores' },
  { id: 'entrenamientos', titulo: 'Entrenamientos' },
  { id: 'asistencia', titulo: 'Asistencia' },
]
const ESTADOS = ['Programado', 'Realizado', 'Cancelado']
const FILTROS_VACIOS = { equipoId: '', jugadorId: '', estado: '', desde: '', hasta: '' }

function porcentajeTexto(valor) {
  return valor === null || valor === undefined ? '—' : `${valor}%`
}

// Cada reporte define sus columnas una sola vez: se usan para la tabla y para el CSV.
const COLUMNAS = {
  jugadores: [
    { titulo: 'Jugador', valor: (f) => f.nombre },
    { titulo: 'Riot ID', valor: (f) => f.riotId },
    { titulo: 'Posición principal', valor: (f) => f.posicion },
    { titulo: 'Servidor', valor: (f) => f.servidor },
    { titulo: 'Equipo', valor: (f) => (f.equipoNombre ? `[${f.equipoEtiqueta}] ${f.equipoNombre}` : 'Sin equipo') },
    { titulo: 'Posición en el equipo', valor: (f) => f.posicionEquipo ?? '—' },
    { titulo: 'Asistencia', valor: (f) => porcentajeTexto(f.porcentaje) },
  ],
  entrenamientos: [
    { titulo: 'Fecha', valor: (f) => formatearFechaHora(f.fechaHora) },
    { titulo: 'Equipo', valor: (f) => `[${f.equipoEtiqueta}] ${f.equipoNombre}` },
    { titulo: 'Entrenamiento', valor: (f) => f.titulo },
    { titulo: 'Duración (min)', valor: (f) => f.duracionMinutos },
    { titulo: 'Estado', valor: (f) => f.estado },
    { titulo: 'Convocados', valor: (f) => f.convocados },
    { titulo: 'Confirmados', valor: (f) => f.confirmados },
    { titulo: 'Asistieron', valor: (f) => (f.estado === 'Realizado' ? f.asistentes : '—') },
  ],
  asistencia: [
    { titulo: 'Jugador', valor: (f) => f.nombre },
    { titulo: 'Riot ID', valor: (f) => f.riotId },
    { titulo: 'Sesiones', valor: (f) => f.sesiones },
    { titulo: 'Asistencias', valor: (f) => f.asistencias },
    { titulo: 'Ausencias', valor: (f) => f.ausencias },
    { titulo: 'Asistencia', valor: (f) => porcentajeTexto(f.porcentaje) },
  ],
}

// Convierte las fechas del filtro (día local) a instantes UTC para el backend.
function aFiltrosApi(filtros) {
  return {
    equipoId: filtros.equipoId,
    jugadorId: filtros.jugadorId,
    estado: filtros.estado,
    desde: filtros.desde ? new Date(`${filtros.desde}T00:00:00`).toISOString() : '',
    hasta: filtros.hasta ? new Date(`${filtros.hasta}T23:59:59.999`).toISOString() : '',
  }
}

async function cargarReporte(pestana, filtros) {
  const filtrosApi = aFiltrosApi(filtros)

  if (pestana === 'entrenamientos') {
    const filas = await api.entrenamientos.listar(filtrosApi)
    return { filas }
  }

  // Las estadísticas no usan el filtro de estado: la asistencia solo existe en entrenamientos realizados.
  const filtrosEstadistica = { ...filtrosApi, estado: '' }

  if (pestana === 'asistencia') {
    const resumen = await api.estadisticas.resumen(filtrosEstadistica)
    return { filas: resumen.porJugador, resumen: resumen.asistencia }
  }

  const [jugadores, resumen] = await Promise.all([
    api.jugadores.listar(),
    api.estadisticas.resumen(filtrosEstadistica),
  ])
  const porcentajes = new Map(resumen.porJugador.map((j) => [j.jugadorId, j.porcentaje]))

  const filas = jugadores
    .filter((j) => !filtros.equipoId || String(j.equipoId) === filtros.equipoId)
    .filter((j) => !filtros.jugadorId || String(j.id) === filtros.jugadorId)
    .map((j) => ({ ...j, porcentaje: porcentajes.get(j.id) ?? null }))

  return { filas }
}

function Reportes() {
  const { sesionActiva } = usePlayer()
  const [pestana, setPestana] = useState('jugadores')
  const [filtros, setFiltros] = useState(FILTROS_VACIOS)
  const [errorFiltro, setErrorFiltro] = useState('')

  const { datos: listaEquipos } = useDatos(
    () => (sesionActiva ? api.equipos.listar() : Promise.resolve([])),
    String(sesionActiva)
  )
  const { datos: listaJugadores } = useDatos(
    () => (sesionActiva ? api.jugadores.listar() : Promise.resolve([])),
    String(sesionActiva)
  )

  const { datos: reporte, cargando, error, recargar } = useDatos(
    () => (sesionActiva ? cargarReporte(pestana, filtros) : Promise.resolve({ filas: [] })),
    `${sesionActiva}|${pestana}|${JSON.stringify(filtros)}`
  )

  const columnas = COLUMNAS[pestana]
  const filas = reporte?.filas ?? []
  const hayFiltros = Object.values(filtros).some(Boolean)

  function manejarFiltro(evento) {
    const { name, value } = evento.target
    const nuevos = { ...filtros, [name]: value }

    if (nuevos.desde && nuevos.hasta && nuevos.desde > nuevos.hasta) {
      setErrorFiltro('La fecha final debe ser igual o posterior a la inicial.')
      return
    }
    setErrorFiltro('')
    setFiltros(nuevos)
  }

  function exportar() {
    const fecha = new Date().toISOString().slice(0, 10)
    descargarCsv(`riftschedule_${pestana}_${fecha}.csv`, generarCsv(columnas, filas))
  }

  if (!sesionActiva) {
    return (
      <section className="container page">
        <div className="card form-card success-card">
          <h2>No has iniciado sesión</h2>
          <p className="muted">Inicia sesión para consultar los reportes.</p>
          <Link to="/login" className="btn btn-gold">Iniciar sesión</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="container page">
      <p className="muted">Consultas</p>
      <h2 className="dashboard-title">Reportes</h2>

      <div className="pestanas" role="tablist">
        {PESTANAS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={pestana === p.id}
            className={pestana === p.id ? 'pestana activa' : 'pestana'}
            onClick={() => setPestana(p.id)}
          >
            {p.titulo}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="filtros filtros-reporte">
          <select name="equipoId" value={filtros.equipoId} onChange={manejarFiltro} aria-label="Equipo">
            <option value="">Todos los equipos</option>
            {(listaEquipos ?? []).map((e) => <option key={e.id} value={e.id}>[{e.etiqueta}] {e.nombre}</option>)}
          </select>

          <select name="jugadorId" value={filtros.jugadorId} onChange={manejarFiltro} aria-label="Jugador">
            <option value="">Todos los jugadores</option>
            {(listaJugadores ?? []).map((j) => <option key={j.id} value={j.id}>{j.nombre}</option>)}
          </select>

          {pestana === 'entrenamientos' && (
            <select name="estado" value={filtros.estado} onChange={manejarFiltro} aria-label="Estado">
              <option value="">Todos los estados</option>
              {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          )}

          <label className="filtro-fecha">
            Desde
            <input type="date" name="desde" value={filtros.desde} onChange={manejarFiltro} />
          </label>
          <label className="filtro-fecha">
            Hasta
            <input type="date" name="hasta" value={filtros.hasta} onChange={manejarFiltro} />
          </label>

          {hayFiltros && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setFiltros(FILTROS_VACIOS)}>
              Quitar filtros
            </button>
          )}

          <button type="button" className="btn btn-gold btn-sm exportar" onClick={exportar} disabled={cargando || filas.length === 0}>
            Exportar CSV
          </button>
        </div>

        {errorFiltro && <div className="alert alert-error">{errorFiltro}</div>}

        {pestana === 'asistencia' && reporte?.resumen && !cargando && (
          <p className="resumen-reporte">
            Asistencia general: <strong>{porcentajeTexto(reporte.resumen.porcentaje)}</strong> ·{' '}
            {reporte.resumen.asistencias} asistencia(s) y {reporte.resumen.ausencias} ausencia(s) en{' '}
            {reporte.resumen.sesiones} convocatoria(s) registradas.
          </p>
        )}

        {cargando ? (
          <Cargando texto="Generando reporte…" />
        ) : error ? (
          <MensajeError error={error} onReintentar={recargar} />
        ) : filas.length === 0 ? (
          <EstadoVacio
            titulo="Sin resultados"
            descripcion={hayFiltros ? 'Ningún registro coincide con los filtros elegidos.' : 'Todavía no hay datos para este reporte.'}
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>{columnas.map((c) => <th key={c.titulo}>{c.titulo}</th>)}</tr>
              </thead>
              <tbody>
                {filas.map((fila, indice) => (
                  <tr key={fila.id ?? fila.jugadorId ?? indice}>
                    {columnas.map((c) => <td key={c.titulo}>{c.valor(fila)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="note">{filas.length} registro(s).</p>
          </div>
        )}

        {pestana !== 'entrenamientos' && (
          <p className="note">
            Asistencia = asistencias ÷ (asistencias + ausencias) × 100, solo sobre entrenamientos realizados con asistencia
            registrada.
          </p>
        )}
      </div>
    </section>
  )
}

export default Reportes