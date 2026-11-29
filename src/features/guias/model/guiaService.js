import { comoPuertoDeGuias } from '../ports.js'

export function crearGuiaService(adapter) {
  const port = comoPuertoDeGuias(adapter)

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
          error: 'No se pudieron cargar las fotos. Revisa que el backend esté en marcha.',
        }
      }
    },
  }
}
