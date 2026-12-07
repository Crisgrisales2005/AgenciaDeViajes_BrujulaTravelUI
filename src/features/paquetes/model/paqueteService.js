import { comoPuertoDePaquetes } from '../ports.js'

export function crearPaqueteService(adapter) {
  const port = comoPuertoDePaquetes(adapter)

  return {
    async obtener(paqueteId) {
      try {
        return { paquete: await port.obtener(paqueteId), error: '' }
      } catch (error) {
        if (String(error?.message ?? '').includes('404')) {
          return { paquete: null, error: 'Ese paquete ya no existe.' }
        }
        return {
          paquete: null,
          error: 'No se pudo cargar el paquete. Inténtalo de nuevo en un momento.',
        }
      }
    },
  }
}
