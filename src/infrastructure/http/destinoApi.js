import { request } from './client.js'
import { ENDPOINTS } from './endpoints.js'

export const destinoApi = {
  listar: () => request(ENDPOINTS.DESTINOS.BASE),
  obtener: (id) => request(ENDPOINTS.DESTINOS.BY_ID(id)),
}
