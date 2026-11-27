function escaparCelda(valor) {
  if (valor === null || valor === undefined) return ''
  const texto = String(valor)
  return /[",\n\r]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto
}

export function generarCsv(columnas, filas) {
  const encabezado = columnas.map((c) => escaparCelda(c.titulo)).join(',')
  const cuerpo = filas.map((fila) => columnas.map((c) => escaparCelda(c.valor(fila))).join(','))
  return [encabezado, ...cuerpo].join('\r\n')
}

export function descargarCsv(nombreArchivo, contenido) {
  // El carácter BOM al inicio hace que Excel reconozca las tildes y la ñ.
  const archivo = new Blob(['\uFEFF' + contenido], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(archivo)

  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombreArchivo
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()

  URL.revokeObjectURL(url)
}