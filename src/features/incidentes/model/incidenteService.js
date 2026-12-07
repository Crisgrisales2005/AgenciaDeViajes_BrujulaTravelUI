import { comoPuertoDeIncidentes } from '../ports.js'

export function crearIncidenteService(adapter) {
  const port = comoPuertoDeIncidentes(adapter)

  return {
    async listarPorUsuario(usuarioId) {
      const id = String(usuarioId ?? '').trim()
      if (!id) {
        return { items: [], error: 'No hay una cuenta para consultar.' }
      }

      try {
        const data = await port.listarPorUsuario(id)
        return { items: Array.isArray(data) ? data : [], error: '' }
      } catch (error) {
        const mensaje = String(error?.message ?? '')
        if (mensaje.includes('404')) {
          return { items: [], error: 'No se encontró esa cuenta.' }
        }
        if (mensaje.includes('422')) {
          return { items: [], error: 'No se encontró esa cuenta.' }
        }
        return {
          items: [],
          error: 'No se pudieron cargar los incidentes. Inténtalo de nuevo en un momento.',
        }
      }
    },
  }
}
