import { request } from './client.js'
import { ENDPOINTS } from './endpoints.js'

export const incidenteApi = {
  listarPorUsuario: (usuarioId) => request(ENDPOINTS.USUARIOS.INCIDENTES(usuarioId)),
}
