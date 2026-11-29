import { request } from './client.js'
import { ENDPOINTS } from './endpoints.js'

export const ragApi = {
  preguntar: (pregunta, usuarioId) =>
    request(ENDPOINTS.RAG.BASE, {
      method: 'POST',
      body: JSON.stringify({
        pregunta,
        ...(usuarioId ? { usuario_id: usuarioId } : {}),
      }),
    }),
  historial: (usuarioId) => request(ENDPOINTS.USUARIOS.HISTORIAL(usuarioId)),
}
