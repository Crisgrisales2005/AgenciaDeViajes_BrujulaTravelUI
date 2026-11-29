import { expect, test } from 'vitest'
import { ENDPOINTS } from './endpoints.js'

test('las rutas del buscador y del asistente están registradas', () => {
  expect(ENDPOINTS.BUSQUEDA.BASE).toBe('/api/search')
  expect(ENDPOINTS.BUSQUEDA.IMAGEN).toBe('/api/search/imagen')
  expect(ENDPOINTS.RAG.BASE).toBe('/api/rag')
  expect(ENDPOINTS.USUARIOS.HISTORIAL('usuario-1')).toBe('/api/usuarios/usuario-1/historial')
})
