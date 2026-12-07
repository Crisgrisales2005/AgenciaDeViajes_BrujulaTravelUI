import { expect, test, vi } from 'vitest'
import { crearIncidenteService } from './incidenteService.js'

test('devuelve la lista y traduce 404 y 422 a mensajes claros', async () => {
  const listarPorUsuario = vi
    .fn()
    .mockResolvedValueOnce([{ id: 'i1' }])
    .mockRejectedValueOnce(new Error('El backend respondió 404 en /api/usuarios/x/incidentes'))
    .mockRejectedValueOnce(new Error('El backend respondió 422 en /api/usuarios/x/incidentes'))
    .mockRejectedValueOnce(new Error('Failed to fetch'))
  const service = crearIncidenteService({ listarPorUsuario })

  expect(await service.listarPorUsuario(' u1 ')).toEqual({ items: [{ id: 'i1' }], error: '' })
  expect(listarPorUsuario).toHaveBeenCalledWith('u1')
  expect((await service.listarPorUsuario('x')).error).toBe('No se encontró esa cuenta.')
  expect((await service.listarPorUsuario('x')).error).toBe('No se encontró esa cuenta.')
  expect((await service.listarPorUsuario('x')).error).toMatch(/Inténtalo de nuevo/)
  expect((await service.listarPorUsuario('  ')).error).toBe('No hay una cuenta para consultar.')
})
