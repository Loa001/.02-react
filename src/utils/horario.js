export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
export const DIAS_CORTOS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
export const HORAS = Array.from({ length: 24 }, (_, hora) => hora)

const HORAS_POR_SEMANA = 7 * 24

// Diferencia entre la hora local y UTC, en horas (Perú: 5).
function desfaseHoras() {
  return Math.round(new Date().getTimezoneOffset() / 60)
}

function desdeIndice(indice) {
  const normalizado = ((indice % HORAS_POR_SEMANA) + HORAS_POR_SEMANA) % HORAS_POR_SEMANA
  return { dia: Math.floor(normalizado / 24), hora: normalizado % 24 }
}

// El servidor guarda día y hora en UTC; la pantalla los muestra en la hora local.
export function localAUtc({ dia, hora }) {
  return desdeIndice(dia * 24 + hora + desfaseHoras())
}

export function utcALocal({ dia, hora }) {
  return desdeIndice(dia * 24 + hora - desfaseHoras())
}

export function claveFranja(dia, hora) {
  return `${dia}-${hora}`
}

export function formatearHora(hora) {
  return `${String(hora % 24).padStart(2, '0')}:00`
}

// Próxima fecha (en el futuro) que cae en ese día de la semana y hora locales. dia: 0 = lunes.
export function proximaFecha(dia, hora) {
  const ahora = new Date()
  const diaActual = (ahora.getDay() + 6) % 7
  const fecha = new Date(ahora)

  fecha.setDate(ahora.getDate() + ((dia - diaActual + 7) % 7))
  fecha.setHours(hora, 0, 0, 0)

  if (fecha <= ahora) fecha.setDate(fecha.getDate() + 7)
  return fecha
}