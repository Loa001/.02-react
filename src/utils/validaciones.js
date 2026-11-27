export const RIOT_ID_REGEX = /^[^#]{3,16}#[A-Za-z0-9]{3,5}$/
export const POSICIONES = ['Top', 'Jungla', 'Mid', 'ADC', 'Support']
export const SERVIDORES = ['LAN', 'LAS']

export function esRiotIdValido(valor) {
  return RIOT_ID_REGEX.test(valor.trim())
}

export function validarJugador(datos) {
  const errores = {}
  const nombre = datos.nombre.trim()

  if (nombre.length < 3 || nombre.length > 30) {
    errores.nombre = 'El nombre debe tener entre 3 y 30 caracteres.'
  }
  if (!esRiotIdValido(datos.riotId)) {
    errores.riotId = 'Usa el formato Nombre#TAG, por ejemplo Kairo#LAN1.'
  }
  if (!POSICIONES.includes(datos.posicion)) {
    errores.posicion = 'Selecciona una posición.'
  }
  if (!SERVIDORES.includes(datos.servidor)) {
    errores.servidor = 'Selecciona un servidor.'
  }

  return errores
}

export const ETIQUETA_REGEX = /^[A-Z0-9]{2,5}$/

export function validarEquipo(datos) {
  const errores = {}
  const nombre = datos.nombre.trim()

  if (nombre.length < 3 || nombre.length > 30) {
    errores.nombre = 'El nombre del equipo debe tener entre 3 y 30 caracteres.'
  }
  if (!ETIQUETA_REGEX.test(datos.etiqueta.trim().toUpperCase())) {
    errores.etiqueta = 'La etiqueta debe tener de 2 a 5 letras o números, sin espacios.'
  }
  if (!SERVIDORES.includes(datos.region)) {
    errores.region = 'Selecciona la región del equipo.'
  }

  return errores
}

export const DURACIONES = [30, 60, 90, 120, 180]

export function validarEntrenamiento(datos) {
  const errores = {}
  const titulo = datos.titulo.trim()
  const fecha = new Date(datos.fechaHora)

  if (!datos.equipoId) {
    errores.equipoId = 'Selecciona el equipo.'
  }
  if (titulo.length < 3 || titulo.length > 60) {
    errores.titulo = 'El título debe tener entre 3 y 60 caracteres.'
  }
  if (!datos.fechaHora || Number.isNaN(fecha.getTime())) {
    errores.fechaHora = 'Indica la fecha y la hora.'
  } else if (fecha <= new Date()) {
    errores.fechaHora = 'Elige una fecha y hora futuras.'
  }
  if (!DURACIONES.includes(Number(datos.duracionMinutos))) {
    errores.duracionMinutos = 'Selecciona la duración.'
  }
  if (datos.notas.length > 200) {
    errores.notas = 'Las notas no pueden superar los 200 caracteres.'
  }

  return errores
}