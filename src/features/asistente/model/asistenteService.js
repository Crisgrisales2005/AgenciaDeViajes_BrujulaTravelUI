import { comoPuertoDeAsistente } from '../ports.js'

export function crearAsistenteService(adapter) {
  const port = comoPuertoDeAsistente(adapter)

  return {
    async historial(usuarioId) {
      const id = String(usuarioId ?? '').trim()
      if (!id) {
        return { items: [], error: 'Escribe el id del usuario.' }
      }

      try {
        const data = await port.historial(id)
        return { items: Array.isArray(data) ? data : [], error: '' }
      } catch (error) {
        const mensaje = String(error?.message ?? '')
        if (mensaje.includes('404')) {
          return { items: [], error: 'No existe ese usuario.' }
        }
        if (mensaje.includes('422')) {
          return { items: [], error: 'El identificador del usuario no es válido.' }
        }
        return {
          items: [],
          error: 'No se pudo cargar el historial. Revisa que el backend esté en marcha.',
        }
      }
    },

    async preguntar(pregunta, usuarioId) {
      const texto = String(pregunta ?? '').trim()
      if (!texto) {
        return {
          respuesta: '',
          fuentes: [],
          error: 'Escribe una pregunta.',
        }
      }

      try {
        const id = String(usuarioId ?? '').trim()
        const data = id ? await port.preguntar(texto, id) : await port.preguntar(texto)
        return {
          respuesta: String(data?.respuesta ?? ''),
          fuentes: Array.isArray(data?.fuentes) ? data.fuentes : [],
          error: '',
        }
      } catch {
        return {
          respuesta: '',
          fuentes: [],
          error: 'No se pudo consultar el asistente. Revisa que el backend esté en marcha.',
        }
      }
    },
  }
}
