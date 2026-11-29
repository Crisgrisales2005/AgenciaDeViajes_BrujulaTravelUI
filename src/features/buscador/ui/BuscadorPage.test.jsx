import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { BuscadorPage } from './BuscadorPage.jsx'

test('filtra por idioma y etiquetas y muestra el puntaje', async () => {
  let resolver
  const buscar = vi.fn(
    () =>
      new Promise((resolve) => {
        resolver = resolve
      }),
  )
  render(<BuscadorPage buscar={buscar} />)

  fireEvent.change(screen.getByLabelText('Consulta'), { target: { value: 'murallas' } })
  fireEvent.change(screen.getByLabelText('Idioma'), { target: { value: 'es' } })
  fireEvent.change(screen.getByLabelText('Etiquetas'), { target: { value: 'historia, caribe' } })
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

  expect((await screen.findByRole('status')).textContent).toContain('Buscando en las guías…')

  resolver({
    items: [
      {
        puntaje: 0.86,
        texto: 'Las murallas se recorren al atardecer.',
        metadatos: { destino_nombre: 'Cartagena de Indias' },
      },
    ],
    error: '',
    vacio: false,
  })

  expect(await screen.findByText('Puntaje: 0.86')).toBeTruthy()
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

test('permite elegir texto-imagen y muestra miniatura, pie y puntaje', async () => {
  const buscar = vi.fn().mockResolvedValue({
    items: [
      {
        puntaje: 0.64,
        url: 'https://cdn.ejemplo.com/murallas.jpg',
        miniatura: 'https://cdn.ejemplo.com/murallas-mini.jpg',
        pie: 'Murallas al atardecer',
      },
    ],
    error: '',
    vacio: false,
  })
  render(<BuscadorPage buscar={buscar} />)

  fireEvent.change(screen.getByLabelText('Tipo de búsqueda'), { target: { value: 'texto-imagen' } })
  expect(screen.queryByLabelText('Idioma')).toBeNull()
  fireEvent.change(screen.getByLabelText('Consulta'), { target: { value: 'murallas' } })
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

  expect(await screen.findByRole('img', { name: 'Murallas al atardecer' })).toBeTruthy()
  expect(screen.getByText('Puntaje: 0.64')).toBeTruthy()
  expect(screen.getByText('Murallas al atardecer')).toBeTruthy()
  expect(buscar).toHaveBeenCalledWith(expect.objectContaining({ tipo: 'texto-imagen', consulta: 'murallas' }))
})

test('imagen-imagen muestra la vista previa antes de buscar', async () => {
  vi.stubGlobal('URL', {
    createObjectURL: () => 'blob:preview',
    revokeObjectURL: () => {},
  })
  const buscar = vi.fn().mockResolvedValue({ items: [], error: '', vacio: true })
  render(<BuscadorPage buscar={buscar} />)

  fireEvent.change(screen.getByLabelText('Tipo de búsqueda'), { target: { value: 'imagen-imagen' } })
  const foto = new File(['foto'], 'playa.jpg', { type: 'image/jpeg' })
  fireEvent.change(screen.getByLabelText('Foto'), { target: { files: [foto] } })

  expect(screen.getByRole('img', { name: 'Vista previa de la foto' }).getAttribute('src')).toBe('blob:preview')

  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))
  expect(await screen.findByText(/No hay imágenes parecidas/)).toBeTruthy()
  expect(buscar).toHaveBeenCalledWith(expect.objectContaining({ tipo: 'imagen-imagen', archivo: foto }))
  vi.unstubAllGlobals()
})

test('si el backend falla, el mensaje queda visible y la pantalla sigue', async () => {
  const buscar = vi.fn().mockResolvedValue({
    items: [],
    error: 'No se pudo buscar. Revisa que el backend esté en marcha.',
    vacio: false,
  })
  render(<BuscadorPage buscar={buscar} />)

  fireEvent.change(screen.getByLabelText('Consulta'), { target: { value: 'playa' } })
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

  expect((await screen.findByRole('alert')).textContent).toMatch(/backend/i)
  expect(screen.getByRole('heading', { name: 'Buscador' })).toBeTruthy()
  expect(screen.queryByText(/No hay resultados/)).toBeNull()
})

test('sin resultados muestra un estado vacío con una sugerencia', async () => {
  const buscar = vi.fn().mockResolvedValue({ items: [], error: '', vacio: true })
  render(<BuscadorPage buscar={buscar} />)

  fireEvent.change(screen.getByLabelText('Consulta'), { target: { value: 'neumático' } })
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

  expect((await screen.findByText(/No hay resultados/)).textContent).toMatch(/centro amurallado/)
})
