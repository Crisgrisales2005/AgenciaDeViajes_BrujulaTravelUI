import { request } from './client.js'
import { ENDPOINTS } from './endpoints.js'

export const resenaApi = {
  listarPorDestino: (destinoId, { skip = 0, limit = 20 } = {}) => {
    const query = new URLSearchParams({ skip: String(skip), limit: String(limit) })
    return request(`${ENDPOINTS.DESTINOS.RESENAS(destinoId)}?${query}`)
  },
}
