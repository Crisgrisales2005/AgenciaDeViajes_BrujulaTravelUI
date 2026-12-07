import { comoPuertoDeResenas } from '../ports.js'

export function crearResenaService(adapter) {
  const port = comoPuertoDeResenas(adapter)

  return {
    // Una página de reseñas; la pantalla pide la siguiente con skip = las que ya tiene.
    async listarPorDestino(destinoId, { skip = 0, limit = 5 } = {}) {
      try {
        const data = await port.listarPorDestino(destinoId, { skip, limit })
        return { items: Array.isArray(data) ? data : [], error: '' }
      } catch {
        return {
          items: [],
          error: 'No se pudieron cargar las reseñas. Inténtalo de nuevo en un momento.',
        }
      }
    },
  }
}
