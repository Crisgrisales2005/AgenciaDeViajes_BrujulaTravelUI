import { comoPuertoDeReservas } from '../ports.js'

export function crearReservaService(adapter) {
  const port = comoPuertoDeReservas(adapter)

  return {
    async listar() {
      try {
        const data = await port.listar()
        return {
          items: Array.isArray(data) ? data : [],
          error: '',
        }
      } catch {
        return {
          items: [],
          error: 'No se pudieron cargar las reservas. Revisa que el backend esté en marcha.',
        }
      }
    },
  }
}
