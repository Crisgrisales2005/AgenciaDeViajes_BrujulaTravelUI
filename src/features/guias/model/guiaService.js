import { comoPuertoDeGuias } from '../ports.js'

const POR_PAGINA = 100
const MAXIMO_DE_PAGINAS = 20

export function crearGuiaService(adapter) {
  const port = comoPuertoDeGuias(adapter)

  // Guías que traen fotos: las usan Destinos y Fotos.
  async function listar() {
    try {
      const data = await port.listar()
      return { items: Array.isArray(data) ? data : [], error: '' }
    } catch {
      return { items: [], error: 'No se pudieron cargar las fotos. Inténtalo de nuevo en un momento.' }
    }
  }

  // Todas las guías. El backend entrega páginas de 100: se piden hasta que una llegue incompleta.
  async function listarTodas() {
    try {
      const items = []
      for (let pagina = 0; pagina < MAXIMO_DE_PAGINAS; pagina += 1) {
        const data = await port.listarPagina({ skip: pagina * POR_PAGINA, limit: POR_PAGINA })
        const lote = Array.isArray(data) ? data : []
        items.push(...lote)
        if (lote.length < POR_PAGINA) break
      }
      return { items, error: '' }
    } catch {
      return { items: [], error: 'No se pudieron cargar las guías. Inténtalo de nuevo en un momento.' }
    }
  }

  async function obtener(guiaId) {
    try {
      return { guia: await port.obtener(guiaId), error: '' }
    } catch (error) {
      const mensaje = String(error?.message ?? '')
      if (mensaje.includes('404') || mensaje.includes('422')) {
        return { guia: null, error: 'Esa guía ya no existe.' }
      }
      return { guia: null, error: 'No se pudo cargar la guía. Inténtalo de nuevo en un momento.' }
    }
  }

  // El asistente cita cada guía por su título y su destino, sin identificador: se busca en el listado.
  async function obtenerPorTitulo(titulo, destinoNombre) {
    const todas = await listarTodas()
    if (todas.error) return { guia: null, error: todas.error }
    const buscado = String(titulo ?? '').trim()
    const delDestino = String(destinoNombre ?? '').trim()
    const encontrada = todas.items.find(
      (guia) => guia.titulo === buscado && (!delDestino || guia.destino?.nombre === delDestino),
    )
    if (!encontrada) return { guia: null, error: 'No encontramos esa guía.' }
    return obtener(encontrada.id)
  }

  return { listar, listarTodas, obtener, obtenerPorTitulo }
}
