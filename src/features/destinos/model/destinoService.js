import { comoPuertoDeDestinos } from '../ports.js'

export function crearDestinoService(adapter) {
  const port = comoPuertoDeDestinos(adapter)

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
          error: 'No se pudieron cargar los destinos. Revisa que el backend esté en marcha.',
        }
      }
    },
  }
}
