const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'
const TIEMPO_LIMITE_MS = 60000

const MENSAJES_POR_ESTADO = {
  0: 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.',
  408: 'El servidor tardó demasiado en responder. Si estaba inactivo, espera unos segundos y vuelve a intentarlo.',
  500: 'Ocurrió un error en el servidor. Inténtalo nuevamente en unos momentos.',
}

export class ApiError extends Error {
  constructor(mensaje, estado, errores = null) {
    super(mensaje)
    this.estado = estado
    this.errores = errores
  }
}

function registrarError(metodo, ruta, detalle) {
  if (import.meta.env.DEV) {
    console.error(`[API] ${metodo} ${ruta}`, detalle)
  }
}

async function solicitar(ruta, { metodo = 'GET', datos } = {}) {
  let respuesta

  try {
    respuesta = await fetch(`${API_URL}/api${ruta}`, {
      method: metodo,
      headers: datos ? { 'Content-Type': 'application/json' } : undefined,
      body: datos ? JSON.stringify(datos) : undefined,
      signal: AbortSignal.timeout(TIEMPO_LIMITE_MS),
    })
  } catch (error) {
    registrarError(metodo, ruta, error)
    const estado = error.name === 'TimeoutError' ? 408 : 0
    throw new ApiError(MENSAJES_POR_ESTADO[estado], estado)
  }

  if (respuesta.status === 204) return null

  const cuerpo = await respuesta.json().catch(() => null)

  if (!respuesta.ok) {
    registrarError(metodo, ruta, { estado: respuesta.status, cuerpo })
    const mensaje =
      respuesta.status >= 500
        ? MENSAJES_POR_ESTADO[500]
        : cuerpo?.mensaje ?? 'Ocurrió un error inesperado.'
    throw new ApiError(mensaje, respuesta.status, cuerpo?.errores ?? null)
  }

  return cuerpo
}

function aConsulta(filtros = {}) {
  const parametros = new URLSearchParams()
  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor !== '' && valor !== null && valor !== undefined) parametros.set(clave, valor)
  }
  const texto = parametros.toString()
  return texto ? `?${texto}` : ''
}

export const api = {
  jugadores: {
    listar: () => solicitar('/jugadores'),
    obtener: (id) => solicitar(`/jugadores/${id}`),
    crear: (datos) => solicitar('/jugadores', { metodo: 'POST', datos }),
    actualizar: (id, datos) => solicitar(`/jugadores/${id}`, { metodo: 'PUT', datos }),
    eliminar: (id) => solicitar(`/jugadores/${id}`, { metodo: 'DELETE' }),
    iniciarSesion: (riotId) => solicitar('/jugadores/sesion', { metodo: 'POST', datos: { riotId } }),
    rango: (id) => solicitar(`/jugadores/${id}/rango`),
  },
  equipos: {
    listar: () => solicitar('/equipos'),
    obtener: (id) => solicitar(`/equipos/${id}`),
    crear: (datos) => solicitar('/equipos', { metodo: 'POST', datos }),
    actualizar: (id, datos) => solicitar(`/equipos/${id}`, { metodo: 'PUT', datos }),
    eliminar: (id) => solicitar(`/equipos/${id}`, { metodo: 'DELETE' }),
    asignarJugador: (id, datos) => solicitar(`/equipos/${id}/integrantes`, { metodo: 'POST', datos }),
    quitarJugador: (id, jugadorId) =>
      solicitar(`/equipos/${id}/integrantes/${jugadorId}`, { metodo: 'DELETE' }),
  },
  entrenamientos: {
    listar: (filtros) => solicitar(`/entrenamientos${aConsulta(filtros)}`),
    obtener: (id) => solicitar(`/entrenamientos/${id}`),
    programar: (datos) => solicitar('/entrenamientos', { metodo: 'POST', datos }),
    actualizar: (id, datos) => solicitar(`/entrenamientos/${id}`, { metodo: 'PUT', datos }),
    cancelar: (id) => solicitar(`/entrenamientos/${id}/cancelar`, { metodo: 'POST' }),
    eliminar: (id) => solicitar(`/entrenamientos/${id}`, { metodo: 'DELETE' }),
    responder: (id, datos) => solicitar(`/entrenamientos/${id}/respuesta`, { metodo: 'PUT', datos }),
    registrarAsistencia: (id, registros) =>
      solicitar(`/entrenamientos/${id}/asistencia`, { metodo: 'PUT', datos: { registros } }),
  },
  estadisticas: {
    resumen: (filtros) => solicitar(`/estadisticas${aConsulta(filtros)}`),
  },
    disponibilidad: {
    obtener: (jugadorId) => solicitar(`/disponibilidad/jugadores/${jugadorId}`),
    guardar: (jugadorId, franjas) =>
      solicitar(`/disponibilidad/jugadores/${jugadorId}`, { metodo: 'PUT', datos: { franjas } }),
    coincidencias: (equipoId) => solicitar(`/disponibilidad/equipos/${equipoId}/coincidencias`),
  },
}