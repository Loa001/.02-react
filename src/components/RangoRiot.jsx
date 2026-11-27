import { useEffect, useState } from 'react'
import { api } from '../services/api.js'

const LIGAS = {
  IRON: 'Hierro',
  BRONZE: 'Bronce',
  SILVER: 'Plata',
  GOLD: 'Oro',
  PLATINUM: 'Platino',
  EMERALD: 'Esmeralda',
  DIAMOND: 'Diamante',
  MASTER: 'Maestro',
  GRANDMASTER: 'Gran Maestro',
  CHALLENGER: 'Retador',
}
const LIGAS_SIN_DIVISION = ['MASTER', 'GRANDMASTER', 'CHALLENGER']

function nombreLiga(clasificacion) {
  const liga = LIGAS[clasificacion.liga] ?? clasificacion.liga
  return LIGAS_SIN_DIVISION.includes(clasificacion.liga) ? liga : `${liga} ${clasificacion.division}`
}

function Cola({ titulo, datos }) {
  return (
    <div className="rango-cola">
      <span className="rango-titulo">{titulo}</span>
      {datos ? (
        <>
          <strong className="rango-liga">
            {nombreLiga(datos)} · {datos.puntos} LP
          </strong>
          <span className="muted">
            {datos.victorias}V {datos.derrotas}D · {datos.porcentajeVictorias}% de victorias
          </span>
        </>
      ) : (
        <span className="muted">Sin clasificar esta temporada</span>
      )}
    </div>
  )
}

function RangoRiot({ jugadorId }) {
  const [rango, setRango] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.jugadores
      .rango(jugadorId)
      .then(setRango)
      .catch((err) => setError(err.message))
  }, [jugadorId])

  return (
    <div className="rango">
      <h3>Rango en Riot</h3>

      {error ? (
        <p className="note">{error}</p>
      ) : !rango ? (
        <p className="muted">Consultando a Riot…</p>
      ) : !rango.disponible ? (
        <p className="note">{rango.motivo}</p>
      ) : (
        <>
          <Cola titulo="Solo/Dúo" datos={rango.soloQ} />
          <Cola titulo="Flexible" datos={rango.flex} />
          <p className="note">Datos obtenidos de la API oficial de Riot Games.</p>
        </>
      )}
    </div>
  )
}

export default RangoRiot