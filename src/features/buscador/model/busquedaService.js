import { comoPuertoDeBusqueda } from '../ports.js'

function filtrosDe(pedido) {
  const idioma = String(pedido?.idioma ?? '').trim()
  const crudas = Array.isArray(pedido?.etiquetas)
    ? pedido.etiquetas
    : String(pedido?.etiquetas ?? '').split(',')
  const etiquetas = crudas.map((etiqueta) => etiqueta.trim()).filter(Boolean)
  return {
    ...(idioma ? { idioma } : {}),
    ...(etiquetas.length ? { etiquetas } : {}),
  }
}

function respuestaDe(data) {
  const items = Array.isArray(data?.resultados) ? data.resultados : []
  return { items, error: '', vacio: items.length === 0 }
}

const FALLO = {
  items: [],
  error: 'No se pudo buscar. Revisa que el backend esté en marcha.',
  vacio: false,
}

export function crearBusquedaService(adapter) {
  const port = comoPuertoDeBusqueda(adapter)

  return {
    async buscar(pedido = {}) {
      const tipo = pedido.tipo || 'texto-texto'
      if (tipo === 'imagen-imagen') {
        if (!pedido.archivo) {
          return { items: [], error: 'Sube una foto antes de buscar.', vacio: false }
        }
        try {
          return respuestaDe(await port.buscar({ tipo, archivo: pedido.archivo }))
        } catch {
          return FALLO
        }
      }

      const consulta = String(pedido.consulta ?? '').trim()
      if (!consulta) {
        return { items: [], error: 'Escribe qué quieres buscar.', vacio: false }
      }
      const filtros = tipo === 'texto-texto' ? filtrosDe(pedido) : {}
      try {
        return respuestaDe(await port.buscar({ tipo, consulta, filtros }))
      } catch {
        return FALLO
      }
    },
  }
}
