import { comoPuertoDeReservas } from '../ports.js'

const SIN_CONEXION = 'No se pudieron cargar las reservas. Inténtalo de nuevo en un momento.'

export function crearReservaService(adapter) {
  const port = comoPuertoDeReservas(adapter)

  return {
    async listar() {
      try {
        const data = await port.listar()
        return { items: Array.isArray(data) ? data : [], error: '' }
      } catch {
        return { items: [], error: SIN_CONEXION }
      }
    },

    // Las reservas de una cuenta, de la más reciente a la más antigua.
    async listarPorUsuario(usuarioId) {
      const id = String(usuarioId ?? '').trim()
      if (!id) return { items: [], error: 'No hay una cuenta para consultar.' }
      try {
        const data = await port.listarPorUsuario(id)
        return { items: Array.isArray(data) ? data : [], error: '' }
      } catch (error) {
        const mensaje = String(error?.message ?? '')
        if (mensaje.includes('404') || mensaje.includes('422')) {
          return { items: [], error: 'No se encontró esa cuenta.' }
        }
        return { items: [], error: SIN_CONEXION }
      }
    },

    async obtener(reservaId) {
      try {
        return { reserva: await port.obtener(reservaId), error: '' }
      } catch (error) {
        const mensaje = String(error?.message ?? '')
        if (mensaje.includes('404') || mensaje.includes('422')) {
          return { reserva: null, error: 'Esa reserva ya no existe.' }
        }
        return { reserva: null, error: 'No se pudo cargar la reserva. Inténtalo de nuevo en un momento.' }
      }
    },
  }
}
