import { afterEach, expect, test, vi } from 'vitest'
import { busquedaApi } from './busquedaApi.js'
import { ragApi } from './ragApi.js'

afterEach(() => {
  vi.unstubAllGlobals()
})

function respuesta(cuerpo) {
  return {
    ok: true,
    status: 200,
    json: async () => cuerpo,
  }
}

test('las rutas de búsqueda están registradas', async () => {
  const { ENDPOINTS } = await import('./endpoints.js')
  expect(ENDPOINTS.BUSQUEDA.BASE).toBe('/api/search')
  expect(ENDPOINTS.BUSQUEDA.IMAGEN).toBe('/api/search/imagen')
})

test('el buscador envía idioma y etiquetas a /api/search', async () => {
  const fetchMock = vi.fn().mockResolvedValue(respuesta({ resultados: [] }))
  vi.stubGlobal('fetch', fetchMock)

  await busquedaApi.buscar({
    tipo: 'texto-texto',
    consulta: 'playa',
    filtros: { idioma: 'es', etiquetas: ['historia', 'caribe'] },
  })

  const [url, options] = fetchMock.mock.calls[0]
  expect(url).toBe('http://localhost:3000/api/search')
  expect(JSON.parse(options.body)).toEqual({
    consulta: 'playa',
    modo: 'semantico',
    filtros: { idioma: 'es', etiquetas: ['historia', 'caribe'] },
  })
})

test('texto-imagen usa el modo imagen y no manda filtros', async () => {
  const fetchMock = vi.fn().mockResolvedValue(respuesta({ resultados: [] }))
  vi.stubGlobal('fetch', fetchMock)

  await busquedaApi.buscar({
    tipo: 'texto-imagen',
    consulta: 'murallas',
    filtros: { idioma: 'es', etiquetas: ['caribe'] },
  })

  const cuerpo = JSON.parse(fetchMock.mock.calls[0][1].body)
  expect(cuerpo).toEqual({ consulta: 'murallas', modo: 'imagen' })
})

test('imagen-imagen sube la foto a /api/search/imagen', async () => {
  const fetchMock = vi.fn().mockResolvedValue(respuesta({ resultados: [] }))
  vi.stubGlobal('fetch', fetchMock)
  const archivo = new File(['foto'], 'playa.jpg', { type: 'image/jpeg' })

  await busquedaApi.buscar({ tipo: 'imagen-imagen', archivo })

  const [url, options] = fetchMock.mock.calls[0]
  expect(url).toBe('http://localhost:3000/api/search/imagen')
  expect(options.body).toBeInstanceOf(FormData)
  expect(options.body.get('archivo')).toBe(archivo)
  expect(options.headers['Content-Type']).toBeUndefined()
})

test('el asistente envía la pregunta a /api/rag', async () => {
  const fetchMock = vi.fn().mockResolvedValue(respuesta({ respuesta: 'ok', fuentes: [] }))
  vi.stubGlobal('fetch', fetchMock)

  await ragApi.preguntar('¿Qué hay en Cartagena?')

  const [url, options] = fetchMock.mock.calls[0]
  expect(url).toBe('http://localhost:3000/api/rag')
  expect(JSON.parse(options.body)).toEqual({ pregunta: '¿Qué hay en Cartagena?' })
})

test('el asistente guarda la consulta a nombre del usuario', async () => {
  const fetchMock = vi.fn().mockResolvedValue(respuesta({ respuesta: 'ok', fuentes: [] }))
  vi.stubGlobal('fetch', fetchMock)

  await ragApi.preguntar('¿Qué hay en Cartagena?', 'usuario-1')

  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
    pregunta: '¿Qué hay en Cartagena?',
    usuario_id: 'usuario-1',
  })
})

test('el historial se pide solo del usuario indicado', async () => {
  const fetchMock = vi.fn().mockResolvedValue(respuesta([]))
  vi.stubGlobal('fetch', fetchMock)

  await ragApi.historial('usuario-1')

  const [url, options] = fetchMock.mock.calls[0]
  expect(url).toBe('http://localhost:3000/api/usuarios/usuario-1/historial')
  expect(options.method).toBeUndefined()
})

test('las reseñas se piden paginadas con skip y limit', async () => {
  const { resenaApi } = await import('./resenaApi.js')
  const fetchMock = vi.fn().mockResolvedValue(respuesta([]))
  vi.stubGlobal('fetch', fetchMock)

  await resenaApi.listarPorDestino('d1', { skip: 5, limit: 5 })

  expect(fetchMock.mock.calls[0][0]).toBe('http://localhost:3000/api/destinos/d1/resenas?skip=5&limit=5')
})

test('las fotos de destinos piden solo las guías con imágenes', async () => {
  const { guiaApi } = await import('./guiaApi.js')
  const fetchMock = vi.fn().mockResolvedValue(respuesta([]))
  vi.stubGlobal('fetch', fetchMock)

  await guiaApi.listar()

  expect(fetchMock.mock.calls[0][0]).toBe('http://localhost:3000/api/guias?con_imagenes=true&limit=100')
})

test('el listado de guías se pide por páginas', async () => {
  const { guiaApi } = await import('./guiaApi.js')
  const fetchMock = vi.fn().mockResolvedValue(respuesta([]))
  vi.stubGlobal('fetch', fetchMock)

  await guiaApi.listarPagina({ skip: 100, limit: 100 })
  await guiaApi.obtener('g1')

  expect(fetchMock.mock.calls[0][0]).toBe('http://localhost:3000/api/guias?skip=100&limit=100')
  expect(fetchMock.mock.calls[1][0]).toBe('http://localhost:3000/api/guias/g1')
})

test('las reservas se piden todas, de una cuenta o de una en una', async () => {
  const { reservaApi } = await import('./reservaApi.js')
  const fetchMock = vi.fn().mockResolvedValue(respuesta([]))
  vi.stubGlobal('fetch', fetchMock)

  await reservaApi.listar()
  await reservaApi.listarPorUsuario('u1')
  await reservaApi.obtener('r1')

  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
    'http://localhost:3000/api/reservas',
    'http://localhost:3000/api/usuarios/u1/reservas',
    'http://localhost:3000/api/reservas/r1',
  ])
})

test('los agentes salen del reporte de ventas y sus soluciones de su propia ruta', async () => {
  const { agenteApi } = await import('./agenteApi.js')
  const fetchMock = vi.fn().mockResolvedValue(respuesta([]))
  vi.stubGlobal('fetch', fetchMock)

  await agenteApi.ventas()
  await agenteApi.soluciones('a1')

  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
    'http://localhost:3000/api/reportes/ventas',
    'http://localhost:3000/api/agentes/a1/soluciones',
  ])
  expect(fetchMock.mock.calls.every(([, opciones]) => opciones.method === undefined)).toBe(true)
})
