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