import { useCallback, useEffect, useState } from 'react'
import { esSeccionAbrible } from './secciones.js'

// Navegación sin librerías. La ruta es { seccion, params } y vive en el historial del navegador:
// así funcionan «Volver», el botón Atrás y recargar la página. Los identificadores viajan en el
// estado del historial y nunca en la dirección, que solo lleva el nombre de la sección.

const INICIO = { seccion: 'inicio', params: {} }

function rutaDeLaDireccion() {
  const seccion = window.location.hash.replace(/^#\/?/, '')
  return seccion && esSeccionAbrible(seccion) ? { seccion, params: {} } : INICIO
}

function leer() {
  const estado = window.history.state
  if (estado?.brujula && estado.ruta?.seccion) {
    return { ruta: estado.ruta, paso: estado.paso ?? 0 }
  }
  return { ruta: rutaDeLaDireccion(), paso: 0 }
}

export function useNavegacion() {
  const [estado, setEstado] = useState(leer)

  useEffect(() => {
    const alMoverse = () => setEstado(leer())
    window.addEventListener('popstate', alMoverse)
    return () => window.removeEventListener('popstate', alMoverse)
  }, [])

  const ir = useCallback((seccion, params = {}) => {
    const anterior = window.history.state?.brujula ? (window.history.state.paso ?? 0) : 0
    const siguiente = { ruta: { seccion, params }, paso: anterior + 1 }
    window.history.pushState({ brujula: true, ...siguiente }, '', `#/${seccion}`)
    setEstado(siguiente)
  }, [])

  // Vuelve a la pantalla anterior; si se entró directo a esta, vuelve a Inicio.
  const volver = useCallback(() => {
    if (window.history.state?.brujula && window.history.state.paso > 0) window.history.back()
    else ir('inicio')
  }, [ir])

  return { ruta: estado.ruta, ir, volver }
}
