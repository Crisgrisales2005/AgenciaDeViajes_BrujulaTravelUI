export const ENDPOINTS = {
  DESTINOS: {
    BASE: '/api/destinos',
    BY_ID: (id) => `/api/destinos/${id}`,
    RESENAS: (id) => `/api/destinos/${id}/resenas`,
  },
  PAQUETES: {
    BY_ID: (id) => `/api/paquetes/${id}`,
  },
  RESERVAS: {
    BASE: '/api/reservas',
    BY_ID: (id) => `/api/reservas/${id}`,
  },
  BUSQUEDA: {
    BASE: '/api/search',
    IMAGEN: '/api/search/imagen',
  },
  RAG: {
    BASE: '/api/rag',
  },
  GUIAS: {
    BASE: '/api/guias',
    BY_ID: (id) => `/api/guias/${id}`,
  },
  USUARIOS: {
    HISTORIAL: (id) => `/api/usuarios/${id}/historial`,
    INCIDENTES: (id) => `/api/usuarios/${id}/incidentes`,
    RESERVAS: (id) => `/api/usuarios/${id}/reservas`,
  },
  AGENTES: {
    SOLUCIONES: (id) => `/api/agentes/${id}/soluciones`,
  },
  REPORTES: {
    VENTAS: '/api/reportes/ventas',
  },
}
