import { request } from './client.js'
import { ENDPOINTS } from './endpoints.js'

export const paqueteApi = {
  obtener: (id) => request(ENDPOINTS.PAQUETES.BY_ID(id)),
}
