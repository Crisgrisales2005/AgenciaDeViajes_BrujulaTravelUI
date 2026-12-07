import { request } from './client.js'
import { ENDPOINTS } from './endpoints.js'

export const reservaApi = {
  listar: () => request(ENDPOINTS.RESERVAS.BASE),
  obtener: (id) => request(ENDPOINTS.RESERVAS.BY_ID(id)),
  listarPorUsuario: (usuarioId) => request(ENDPOINTS.USUARIOS.RESERVAS(usuarioId)),
}
