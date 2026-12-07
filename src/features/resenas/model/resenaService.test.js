import { expect, test, vi } from 'vitest'
import { crearResenaService } from './resenaService.js'

test('pide la página indicada y si falla devuelve un mensaje', async () => {
  const listarPorDestino = vi.fn().mockResolvedValueOnce([{ id: 'r1' }]).mockRejectedValueOnce(new Error('x'))
  const service = crearResenaService({ listarPorDestino })

  expect(await service.listarPorDestino('d1', { skip: 5, limit: 5 })).toEqual({ items: [{ id: 'r1' }], error: '' })
  expect(listarPorDestino).toHaveBeenCalledWith('d1', { skip: 5, limit: 5 })
  expect((await service.listarPorDestino('d1')).error).toBe('No se pudieron cargar las reseñas. Inténtalo de nuevo en un momento.')
})
