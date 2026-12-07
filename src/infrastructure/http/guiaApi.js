import { request } from './client.js'
import { ENDPOINTS } from './endpoints.js'

export const guiaApi = {
  // Para las fotos: solo las guías que traen imágenes.
  listar: () => request(`${ENDPOINTS.GUIAS.BASE}?con_imagenes=true&limit=100`),
  // Para el listado de guías: el backend entrega como máximo 100 por página.
  listarPagina: ({ skip = 0, limit = 100 } = {}) => {
    const query = new URLSearchParams({ skip: String(skip), limit: String(limit) })
    return request(`${ENDPOINTS.GUIAS.BASE}?${query}`)
  },
  obtener: (id) => request(ENDPOINTS.GUIAS.BY_ID(id)),
}
