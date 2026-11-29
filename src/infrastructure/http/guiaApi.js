import { request } from './client.js'
import { ENDPOINTS } from './endpoints.js'

export const guiaApi = {
  listar: () => request(ENDPOINTS.GUIAS.BASE),
  obtener: (id) => request(ENDPOINTS.GUIAS.BY_ID(id)),
}
