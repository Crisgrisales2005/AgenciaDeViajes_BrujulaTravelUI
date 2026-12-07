import { expect, test, vi } from 'vitest'
import { crearAgenteService } from './agenteService.js'

const fila = { agente_id: 'a1', codigo: 'AG-001', nombre: 'Marcela Ríos', numero_reservas: 3, total_vendido: 10700000 }

test('los agentes salen del reporte de ventas, con nombres propios de la interfaz', async () => {
  const service = crearAgenteService({ ventas: vi.fn().mockResolvedValue([fila]), soluciones: vi.fn() })

  expect(await service.listar()).toEqual({
    items: [{ id: 'a1', codigo: 'AG-001', nombre: 'Marcela Ríos', reservas: 3, totalVendido: 10700000 }],
    error: '',
  })
})

test('varias peticiones seguidas comparten una sola llamada, hasta que caduca', async () => {
  let reloj = 1000
  const ventas = vi.fn().mockResolvedValue([fila])
  const service = crearAgenteService({ ventas, soluciones: vi.fn() }, () => reloj)

  await Promise.all([service.listar(), service.listar(), service.listar()])
  expect(ventas).toHaveBeenCalledTimes(1)

  reloj += 29_000
  await service.listar()
  expect(ventas).toHaveBeenCalledTimes(1)

  reloj += 2_000
  await service.listar()
  expect(ventas).toHaveBeenCalledTimes(2)
})

test('un fallo no se guarda: la siguiente petición vuelve a intentarlo', async () => {
  const ventas = vi.fn().mockRejectedValueOnce(new Error('caído')).mockResolvedValueOnce([fila])
  const service = crearAgenteService({ ventas, soluciones: vi.fn() })

  expect(await service.listar()).toEqual({
    items: [],
    error: 'No se pudieron cargar los agentes. Inténtalo de nuevo en un momento.',
  })
  expect((await service.listar()).items).toHaveLength(1)
  expect(ventas).toHaveBeenCalledTimes(2)
})

test('las soluciones de un agente: la lista o un mensaje claro', async () => {
  const soluciones = vi
    .fn()
    .mockResolvedValueOnce([{ incidente_id: 'i1' }])
    .mockRejectedValueOnce(new Error('El backend respondió 404 en /api/agentes/x/soluciones'))
    .mockRejectedValueOnce(new Error('Failed to fetch'))
  const service = crearAgenteService({ ventas: vi.fn(), soluciones })

  expect(await service.soluciones('a1')).toEqual({ items: [{ incidente_id: 'i1' }], error: '' })
  expect(soluciones).toHaveBeenCalledWith('a1')
  expect((await service.soluciones('x')).error).toBe('Ese agente ya no existe.')
  expect((await service.soluciones('a1')).error).toMatch(/Inténtalo de nuevo/)
})

test('el puerto exige ventas y soluciones', () => {
  expect(() => crearAgenteService({ ventas: vi.fn() })).toThrow(/soluciones/)
})
