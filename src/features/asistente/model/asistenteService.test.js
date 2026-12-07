import { expect, test, vi } from 'vitest'
import { crearAsistenteService } from './asistenteService.js'

test('devuelve la respuesta y las fuentes', async () => {
  const preguntar = vi.fn().mockResolvedValue({
    respuesta: 'Camina temprano.',
    fuentes: [{ guia: 'Guía', destino: 'Cartagena de Indias', fragmento: 'A primera hora.' }],
  })
  const service = crearAsistenteService({ preguntar, historial: vi.fn() })

  const resultado = await service.preguntar('  ¿Qué hago en Cartagena?  ')

  expect(preguntar).toHaveBeenCalledWith('¿Qué hago en Cartagena?')
  expect(resultado.error).toBe('')
  expect(resultado.respuesta).toBe('Camina temprano.')
  expect(resultado.fuentes).toHaveLength(1)
})

test('si el asistente no responde, devuelve un mensaje y no lanza', async () => {
  const service = crearAsistenteService({
    preguntar: vi.fn().mockRejectedValue(new Error('falló')),
    historial: vi.fn(),
  })

  const resultado = await service.preguntar('¿Qué hay?')

  expect(resultado.respuesta).toBe('')
  expect(resultado.fuentes).toEqual([])
  expect(resultado.error).toBe('No se pudo consultar el asistente. Inténtalo de nuevo en un momento.')
})

test('pregunta con usuario y el historial sale de más reciente a más antiguo', async () => {
  const preguntar = vi.fn().mockResolvedValue({ respuesta: 'ok', fuentes: [] })
  const historial = vi.fn().mockResolvedValue([
    { consulta: 'la reciente', respuesta: 'hoy', fecha: '2026-11-29T15:00:00+00:00' },
    { consulta: 'la antigua', respuesta: 'ayer', fecha: '2026-11-28T15:00:00+00:00' },
  ])
  const service = crearAsistenteService({ preguntar, historial })

  await service.preguntar('¿Qué hay en Cartagena?', '  usuario-1  ')
  const resultado = await service.historial(' usuario-1 ')

  expect(preguntar).toHaveBeenCalledWith('¿Qué hay en Cartagena?', 'usuario-1')
  expect(historial).toHaveBeenCalledWith('usuario-1')
  expect(resultado.error).toBe('')
  expect(resultado.items.map((item) => item.consulta)).toEqual(['la reciente', 'la antigua'])
})

test('un usuario inexistente no rompe la pantalla', async () => {
  const service = crearAsistenteService({
    preguntar: vi.fn(),
    historial: vi.fn().mockRejectedValue(new Error('El backend respondió 404 en /api/usuarios/x/historial')),
  })

  const resultado = await service.historial('usuario-1')

  expect(resultado.items).toEqual([])
  expect(resultado.error).toBe('No se encontró esa cuenta.')
})
