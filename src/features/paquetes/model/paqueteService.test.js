import { expect, test, vi } from 'vitest'
import { crearPaqueteService } from './paqueteService.js'

test('devuelve el paquete o un mensaje si no existe o no hay conexión', async () => {
  const obtener = vi
    .fn()
    .mockResolvedValueOnce({ id: 'p1' })
    .mockRejectedValueOnce(new Error('El backend respondió 404 en /api/paquetes/p2'))
    .mockRejectedValueOnce(new Error('Failed to fetch'))
  const service = crearPaqueteService({ obtener })

  expect(await service.obtener('p1')).toEqual({ paquete: { id: 'p1' }, error: '' })
  expect(await service.obtener('p2')).toEqual({ paquete: null, error: 'Ese paquete ya no existe.' })
  expect((await service.obtener('p3')).error).toMatch(/Inténtalo de nuevo/)
})

test('el puerto exige obtener()', () => {
  expect(() => crearPaqueteService({})).toThrow(/obtener/)
})
