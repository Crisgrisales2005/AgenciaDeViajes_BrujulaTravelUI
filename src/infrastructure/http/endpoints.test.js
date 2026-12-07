import { expect, test } from 'vitest'
import { ENDPOINTS } from './endpoints.js'

test('las rutas del buscador y del asistente están registradas', () => {
  expect(ENDPOINTS.BUSQUEDA.BASE).toBe('/api/search')
  expect(ENDPOINTS.BUSQUEDA.IMAGEN).toBe('/api/search/imagen')
  expect(ENDPOINTS.RAG.BASE).toBe('/api/rag')
  expect(ENDPOINTS.USUARIOS.HISTORIAL('usuario-1')).toBe('/api/usuarios/usuario-1/historial')
})

test('las rutas de paquete, reseñas e incidentes coinciden con el backend', () => {
  expect(ENDPOINTS.PAQUETES.BY_ID('p1')).toBe('/api/paquetes/p1')
  expect(ENDPOINTS.DESTINOS.RESENAS('d1')).toBe('/api/destinos/d1/resenas')
  expect(ENDPOINTS.USUARIOS.INCIDENTES('u1')).toBe('/api/usuarios/u1/incidentes')
})

test('las rutas de las reservas de una cuenta y de los agentes coinciden con el backend', () => {
  expect(ENDPOINTS.USUARIOS.RESERVAS('u1')).toBe('/api/usuarios/u1/reservas')
  expect(ENDPOINTS.AGENTES.SOLUCIONES('a1')).toBe('/api/agentes/a1/soluciones')
  expect(ENDPOINTS.REPORTES.VENTAS).toBe('/api/reportes/ventas')
  expect(ENDPOINTS.GUIAS.BY_ID('g1')).toBe('/api/guias/g1')
  expect(ENDPOINTS.RESERVAS.BY_ID('r1')).toBe('/api/reservas/r1')
})
