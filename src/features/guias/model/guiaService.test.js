import { expect, test, vi } from 'vitest'
import { crearGuiaService } from './guiaService.js'

function puerto(metodos = {}) {
  return { listar: vi.fn(), listarPagina: vi.fn(), obtener: vi.fn(), ...metodos }
}

const guias = (desde, cuantas) =>
  Array.from({ length: cuantas }, (_, i) => ({ id: `g${desde + i}`, titulo: `Guía ${desde + i}` }))

test('las guías con fotos se piden de una vez y un fallo no lanza', async () => {
  const listar = vi.fn().mockResolvedValueOnce([{ id: 'g1' }]).mockRejectedValueOnce(new Error('x'))
  const service = crearGuiaService(puerto({ listar }))

  expect(await service.listar()).toEqual({ items: [{ id: 'g1' }], error: '' })
  expect((await service.listar()).error).toBe('No se pudieron cargar las fotos. Inténtalo de nuevo en un momento.')
})

test('todas las guías: pide páginas de 100 hasta que una llega incompleta', async () => {
  const listarPagina = vi
    .fn()
    .mockResolvedValueOnce(guias(0, 100))
    .mockResolvedValueOnce(guias(100, 100))
    .mockResolvedValueOnce(guias(200, 7))
  const service = crearGuiaService(puerto({ listarPagina }))

  const resultado = await service.listarTodas()

  expect(resultado.error).toBe('')
  expect(resultado.items).toHaveLength(207)
  expect(listarPagina.mock.calls).toEqual([
    [{ skip: 0, limit: 100 }],
    [{ skip: 100, limit: 100 }],
    [{ skip: 200, limit: 100 }],
  ])
})

test('si una página falla no devuelve una lista a medias', async () => {
  const listarPagina = vi.fn().mockResolvedValueOnce(guias(0, 100)).mockRejectedValueOnce(new Error('caído'))
  const service = crearGuiaService(puerto({ listarPagina }))

  expect(await service.listarTodas()).toEqual({
    items: [],
    error: 'No se pudieron cargar las guías. Inténtalo de nuevo en un momento.',
  })
})

test('una guía: la devuelve o explica por qué no', async () => {
  const obtener = vi
    .fn()
    .mockResolvedValueOnce({ id: 'g1' })
    .mockRejectedValueOnce(new Error('El backend respondió 404 en /api/guias/g2'))
    .mockRejectedValueOnce(new Error('Failed to fetch'))
  const service = crearGuiaService(puerto({ obtener }))

  expect(await service.obtener('g1')).toEqual({ guia: { id: 'g1' }, error: '' })
  expect(await service.obtener('g2')).toEqual({ guia: null, error: 'Esa guía ya no existe.' })
  expect((await service.obtener('g3')).error).toMatch(/Inténtalo de nuevo/)
})

test('la guía que cita el asistente se busca por título y destino', async () => {
  const listarPagina = vi.fn().mockResolvedValue([
    { id: 'g-cali', titulo: 'Cómo llegar', destino: { nombre: 'Cali' } },
    { id: 'g-leticia', titulo: 'Cómo llegar', destino: { nombre: 'Leticia' } },
  ])
  const obtener = vi.fn().mockResolvedValue({ id: 'g-leticia', titulo: 'Cómo llegar' })
  const service = crearGuiaService(puerto({ listarPagina, obtener }))

  const resultado = await service.obtenerPorTitulo(' Cómo llegar ', 'Leticia')

  expect(obtener).toHaveBeenCalledWith('g-leticia')
  expect(resultado).toEqual({ guia: { id: 'g-leticia', titulo: 'Cómo llegar' }, error: '' })
  expect(await service.obtenerPorTitulo('No está', 'Leticia')).toEqual({ guia: null, error: 'No encontramos esa guía.' })
})

test('el puerto exige listar, listarPagina y obtener', () => {
  expect(() => crearGuiaService({ listar: vi.fn(), obtener: vi.fn() })).toThrow(/listarPagina/)
})
