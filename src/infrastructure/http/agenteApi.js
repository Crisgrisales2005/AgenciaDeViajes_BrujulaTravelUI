import { request } from './client.js'
import { ENDPOINTS } from './endpoints.js'

export const agenteApi = {
  // El reporte de ventas trae a todos los agentes, también a los que no han vendido.
  ventas: () => request(ENDPOINTS.REPORTES.VENTAS),
  soluciones: (agenteId) => request(ENDPOINTS.AGENTES.SOLUCIONES(agenteId)),
}
