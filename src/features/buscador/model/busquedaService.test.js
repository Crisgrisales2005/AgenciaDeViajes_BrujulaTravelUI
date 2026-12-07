import { expect, test, vi } from 'vitest'
import { crearBusquedaService } from './busquedaService.js'

test('separa las etiquetas y devuelve el puntaje de cada resultado', async () => {
  const buscar = vi.fn().mockResolvedValue({
    resultados: [{ puntaje: 0.86, texto: 'Murallas', metadatos: { destino_nombre: 'Cartagena' } }],
  })
  const service = crearBusquedaService({ buscar })

  const resultado = await service.buscar({
    tipo: 'texto-texto',
    consulta: ' murallas ',
    idioma: ' es ',
    etiquetas: 'historia, caribe',
  })

  expect(buscar).toHaveBeenCalledWith({
    tipo: 'texto-texto',
    consulta: 'murallas',
    filtros: { idioma: 'es', etiquetas: ['historia', 'caribe'] },
  })
  expect(resultado.error).toBe('')
  expect(resultado.vacio).toBe(false)
  expect(resultado.items[0].puntaje).toBe(0.86)
})

test('texto-imagen no manda filtros', async () => {
  const buscar = vi.fn().mockResolvedValue({ resultados: [] })
  const service = crearBusquedaService({ buscar })

  await service.buscar({
    tipo: 'texto-imagen',
    consulta: 'playa',
    idioma: 'es',
    etiquetas: 'caribe',
  })

  expect(buscar).toHaveBeenCalledWith({
    tipo: 'texto-imagen',
    consulta: 'playa',
    filtros: {},
  })
})

test('imagen-imagen envía el archivo y sin foto avisa', async () => {
  const buscar = vi.fn().mockResolvedValue({ resultados: [] })
  const service = crearBusquedaService({ buscar })
  const archivo = new File(['foto'], 'playa.jpg', { type: 'image/jpeg' })

  const sinFoto = await service.buscar({ tipo: 'imagen-imagen' })
  expect(sinFoto.error).toMatch(/foto/i)
  expect(buscar).not.toHaveBeenCalled()

  const conFoto = await service.buscar({ tipo: 'imagen-imagen', archivo })
  expect(buscar).toHaveBeenCalledWith({ tipo: 'imagen-imagen', archivo })
  expect(conFoto.vacio).toBe(true)
})

test('sin resultados marca el estado vacío', async () => {
  const service = crearBusquedaService({
    buscar: vi.fn().mockResolvedValue({ resultados: [] }),
  })

  const resultado = await service.buscar({ consulta: 'neumático', idioma: '', etiquetas: '' })

  expect(resultado.items).toEqual([])
  expect(resultado.vacio).toBe(true)
  expect(resultado.error).toBe('')
})

test('si la búsqueda falla, devuelve un mensaje y no lanza', async () => {
  const service = crearBusquedaService({
    buscar: vi.fn().mockRejectedValue(new Error('caído')),
  })

  const resultado = await service.buscar({ consulta: 'playa' })

  expect(resultado.items).toEqual([])
  expect(resultado.vacio).toBe(false)
  expect(resultado.error).toBe('No se pudo buscar. Inténtalo de nuevo en un momento.')
})
