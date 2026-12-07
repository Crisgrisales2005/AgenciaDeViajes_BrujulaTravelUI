import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { BuscadorPage } from './BuscadorPage.jsx'

const texto = {
  puntaje: 0.86,
  texto: 'Las murallas se recorren al atardecer.',
  metadatos: {
    destino_nombre: 'Cartagena de Indias',
    destino_id: 'destino-1',
    doc_id: 'guia-4',
    estrategia_chunking: 'sentence-aware',
  },
}
const foto = {
  puntaje: 0.64,
  url: 'https://cdn.ejemplo.com/murallas.jpg',
  miniatura: 'https://cdn.ejemplo.com/murallas-mini.jpg',
  pie: 'Murallas al atardecer',
}

test('filtra por idioma y etiquetas y muestra la coincidencia', async () => {
  let resolver
  const buscar = vi.fn(
    () =>
      new Promise((resolve) => {
        resolver = resolve
      }),
  )
  render(<BuscadorPage buscar={buscar} />)

  fireEvent.change(screen.getByLabelText('Qué buscas'), { target: { value: 'murallas' } })
  fireEvent.change(screen.getByLabelText('Idioma'), { target: { value: 'es' } })
  fireEvent.change(screen.getByLabelText('Etiquetas'), { target: { value: 'historia, caribe' } })
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

  expect((await screen.findByRole('status')).textContent).toContain('Buscando en las guías…')

  resolver({ items: [texto], error: '', vacio: false })

  expect(await screen.findByText('Coincidencia: 0,86')).toBeTruthy()
  expect(screen.getByText('Las murallas se recorren al atardecer.')).toBeTruthy()
  expect(screen.getByText('Cartagena de Indias')).toBeTruthy()
  expect(buscar).toHaveBeenCalledWith({
    tipo: 'texto-texto',
    consulta: 'murallas',
    idioma: 'es',
    etiquetas: 'historia, caribe',
    archivo: null,
  })
})

test('un resultado de texto lleva a su guía y a su destino, sin mostrar datos técnicos', async () => {
  const onVerGuia = vi.fn()
  const onVerDestino = vi.fn()
  const buscar = vi.fn().mockResolvedValue({ items: [texto], error: '', vacio: false })
  const { container } = render(<BuscadorPage buscar={buscar} onVerGuia={onVerGuia} onVerDestino={onVerDestino} />)

  fireEvent.change(screen.getByLabelText('Qué buscas'), { target: { value: 'murallas' } })
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Ver la guía' }))
  fireEvent.click(screen.getByRole('button', { name: 'Ver el destino' }))

  expect(onVerGuia).toHaveBeenCalledWith('guia-4')
  expect(onVerDestino).toHaveBeenCalledWith('destino-1')
  expect(container.textContent).not.toMatch(/guia-4|destino-1|sentence-aware|chunk|vector/i)
})

test('permite buscar fotos por descripción y muestra miniatura, pie y coincidencia', async () => {
  const onVerFoto = vi.fn()
  const buscar = vi.fn().mockResolvedValue({ items: [foto], error: '', vacio: false })
  render(<BuscadorPage buscar={buscar} onVerFoto={onVerFoto} />)

  fireEvent.click(screen.getByLabelText('Fotos por descripción'))
  expect(screen.queryByLabelText('Idioma')).toBeNull()
  fireEvent.change(screen.getByLabelText('Qué buscas'), { target: { value: 'murallas' } })
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

  const imagen = await screen.findByRole('img', { name: 'Murallas al atardecer' })
  expect(imagen.getAttribute('src')).toBe('https://cdn.ejemplo.com/murallas-mini.jpg')
  expect(screen.getByText('Coincidencia: 0,64')).toBeTruthy()
  expect(screen.getByText('Murallas al atardecer')).toBeTruthy()
  expect(buscar).toHaveBeenCalledWith(expect.objectContaining({ tipo: 'texto-imagen', consulta: 'murallas' }))

  fireEvent.click(screen.getByRole('button', { name: 'Ver en Fotos' }))
  expect(onVerFoto).toHaveBeenCalledWith('https://cdn.ejemplo.com/murallas.jpg')
})

test('la búsqueda por foto muestra la vista previa antes de buscar', async () => {
  vi.stubGlobal('URL', {
    createObjectURL: () => 'blob:preview',
    revokeObjectURL: () => {},
  })
  const buscar = vi.fn().mockResolvedValue({ items: [], error: '', vacio: true })
  render(<BuscadorPage buscar={buscar} />)

  fireEvent.click(screen.getByLabelText('Fotos parecidas a una foto'))
  const archivo = new File(['foto'], 'playa.jpg', { type: 'image/jpeg' })
  fireEvent.change(screen.getByLabelText('Foto'), { target: { files: [archivo] } })

  expect(screen.getByRole('img', { name: 'Vista previa de la foto' }).getAttribute('src')).toBe('blob:preview')

  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))
  expect(await screen.findByText(/No hay fotos parecidas/)).toBeTruthy()
  expect(buscar).toHaveBeenCalledWith(expect.objectContaining({ tipo: 'imagen-imagen', archivo }))
  vi.unstubAllGlobals()
})

test('las tres formas de buscar son opciones de un mismo grupo', () => {
  render(<BuscadorPage buscar={vi.fn()} />)

  const opciones = screen.getAllByRole('radio')
  expect(opciones.map((opcion) => opcion.value)).toEqual(['texto-texto', 'texto-imagen', 'imagen-imagen'])
  expect(opciones.map((opcion) => opcion.checked)).toEqual([true, false, false])
  expect(new Set(opciones.map((opcion) => opcion.name)).size).toBe(1)
  expect(screen.getByRole('group', { name: 'Qué quieres encontrar' })).toBeTruthy()
})

test('si la búsqueda falla, el mensaje queda visible y la pantalla sigue', async () => {
  const buscar = vi.fn().mockResolvedValue({
    items: [],
    error: 'No se pudo buscar. Inténtalo de nuevo en un momento.',
    vacio: false,
  })
  render(<BuscadorPage buscar={buscar} />)

  fireEvent.change(screen.getByLabelText('Qué buscas'), { target: { value: 'playa' } })
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

  expect((await screen.findByRole('alert')).textContent).toMatch(/No se pudo buscar/)
  expect(screen.getByRole('heading', { name: 'Buscador' })).toBeTruthy()
  expect(screen.queryByText(/No hay resultados/)).toBeNull()
})

test('sin resultados muestra un estado vacío con una sugerencia', async () => {
  const buscar = vi.fn().mockResolvedValue({ items: [], error: '', vacio: true })
  render(<BuscadorPage buscar={buscar} />)

  fireEvent.change(screen.getByLabelText('Qué buscas'), { target: { value: 'neumático' } })
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

  expect((await screen.findByText(/No hay resultados/)).textContent).toMatch(/centro amurallado/)
})
