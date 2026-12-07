import { expect, test, vi } from 'vitest'
import { crearReservaService } from './reservaService.js'

function puerto(metodos = {}) {
  return { listar: vi.fn(), obtener: vi.fn(), listarPorUsuario: vi.fn(), ...metodos }
}

test('lista las reservas y si falla devuelve un mensaje sin lanzar', async () => {
  const listar = vi.fn().mockResolvedValueOnce([{ id: 'r1' }]).mockRejectedValueOnce(new Error('Failed to fetch'))
  const service = crearReservaService(puerto({ listar }))

  expect(await service.listar()).toEqual({ items: [{ id: 'r1' }], error: '' })
  expect(await service.listar()).toEqual({
    items: [],
    error: 'No se pudieron cargar las reservas. Inténtalo de nuevo en un momento.',
  })
})

test('las reservas de una cuenta: pide las suyas y traduce los errores', async () => {
  const listarPorUsuario = vi
    .fn()
    .mockResolvedValueOnce([{ id: 'r1' }])
    .mockRejectedValueOnce(new Error('El backend respondió 404 en /api/usuarios/x/reservas'))
    .mockRejectedValueOnce(new Error('Failed to fetch'))
  const service = crearReservaService(puerto({ listarPorUsuario }))

  expect(await service.listarPorUsuario(' u1 ')).toEqual({ items: [{ id: 'r1' }], error: '' })
  expect(listarPorUsuario).toHaveBeenCalledWith('u1')
  expect((await service.listarPorUsuario('x')).error).toBe('No se encontró esa cuenta.')
  expect((await service.listarPorUsuario('x')).error).toMatch(/Inténtalo de nuevo/)
  expect((await service.listarPorUsuario('  ')).error).toBe('No hay una cuenta para consultar.')
  expect(listarPorUsuario).toHaveBeenCalledTimes(3)
})

test('una reserva: la devuelve o explica por qué no', async () => {
  const obtener = vi
    .fn()
    .mockResolvedValueOnce({ id: 'r1' })
    .mockRejectedValueOnce(new Error('El backend respondió 404 en /api/reservas/r2'))
    .mockRejectedValueOnce(new Error('Failed to fetch'))
  const service = crearReservaService(puerto({ obtener }))

  expect(await service.obtener('r1')).toEqual({ reserva: { id: 'r1' }, error: '' })
  expect(await service.obtener('r2')).toEqual({ reserva: null, error: 'Esa reserva ya no existe.' })
  expect((await service.obtener('r3')).error).toMatch(/Inténtalo de nuevo/)
})

test('el puerto exige listar, obtener y listarPorUsuario', () => {
  expect(() => crearReservaService({ listar: vi.fn(), obtener: vi.fn() })).toThrow(/listarPorUsuario/)
})
