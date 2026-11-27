const FORMATO_FECHA_HORA = new Intl.DateTimeFormat('es-PE', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatearFechaHora(valor) {
  return FORMATO_FECHA_HORA.format(new Date(valor))
}

function dosDigitos(numero) {
  return String(numero).padStart(2, '0')
}

// Convierte una fecha al formato que usa <input type="datetime-local">: "2026-12-05T19:30"
export function aValorLocal(fecha) {
  return (
    `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}` +
    `T${dosDigitos(fecha.getHours())}:${dosDigitos(fecha.getMinutes())}`
  )
}