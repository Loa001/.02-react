import { useEffect, useRef, useState } from 'react'

export function useDatos(cargarDatos, clave = '') {
  const [version, setVersion] = useState(0)
  const [estado, setEstado] = useState({ solicitud: null, datos: null, error: null })
  const cargarRef = useRef(cargarDatos)

  useEffect(() => {
    cargarRef.current = cargarDatos
  })

  const solicitud = `${clave}|${version}`

  useEffect(() => {
    let activo = true

    cargarRef.current()
      .then((datos) => {
        if (activo) setEstado({ solicitud, datos, error: null })
      })
      .catch((error) => {
        if (activo) setEstado((anterior) => ({ solicitud, datos: anterior.datos, error }))
      })

    return () => {
      activo = false
    }
  }, [solicitud])

  function setDatos(valor) {
    setEstado((anterior) => ({
      ...anterior,
      datos: typeof valor === 'function' ? valor(anterior.datos) : valor,
    }))
  }

  function recargar() {
    setVersion((v) => v + 1)
  }

  return {
    datos: estado.datos,
    error: estado.solicitud === solicitud ? estado.error : null,
    cargando: estado.solicitud !== solicitud,
    setDatos,
    recargar,
  }
}