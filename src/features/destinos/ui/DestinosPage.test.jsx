import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { DestinosPage } from './DestinosPage.jsx'

const sinGuias = () => vi.fn().mockResolvedValue({ items: [], error: '' })

test('al elegir un destino muestra la foto y su descripción', async () => {
  const listar = vi.fn().mockResolvedValue({
    items: [
      {
        id: 'destino-1',
        nombre: 'Cartagena de Indias',
        descripcion: 'Ciudad amurallada del Caribe colombiano.',
        ubicacion: { pais: 'Colombia', region: 'Caribe' },
      },
    ],
    error: '',
  })
  const listarGuias = vi.fn().mockResolvedValue({
    items: [
      {
        id: 'guia-1',
        titulo: 'Guía esencial de Cartagena de Indias',
        destino: { id: 'destino-1', nombre: 'Cartagena de Indias' },
        imagenes: [
          {
            id: 'foto-1',
            miniatura: 'https://cdn.ejemplo.com/mini.jpg',
            url: 'https://cdn.ejemplo.com/murallas.jpg',
            pie: 'Murallas de Cartagena al atardecer',
          },
        ],
      },
    ],
    error: '',
  })
  render(<DestinosPage listar={listar} listarGuias={listarGuias} />)

  const foto = await screen.findByRole('img', { name: 'Murallas de Cartagena al atardecer' })
  expect(screen.queryByRole('button', { name: 'Cargar destinos' })).toBeNull()
  expect(foto.getAttribute('src')).toBe('https://cdn.ejemplo.com/murallas.jpg')
  expect(screen.getByText('Murallas de Cartagena al atardecer')).toBeTruthy()
  expect(screen.getByText('Ciudad amurallada del Caribe colombiano.')).toBeTruthy()
})

test('muestra región y país del modelo, y solo el país si no hay región', async () => {
  const listar = vi.fn().mockResolvedValue({
    items: [
      {
        id: 'destino-1',
        nombre: 'Cartagena de Indias',
        descripcion: 'Ciudad amurallada.',
        ubicacion: { pais: 'Colombia', region: 'Caribe' },
      },
      {
        id: 'destino-2',
        nombre: 'Medellín',
        descripcion: 'Ciudad de la eterna primavera.',
        ubicacion: { pais: 'Colombia', region: null },
      },
    ],
    error: '',
  })
  render(<DestinosPage listar={listar} listarGuias={sinGuias()} />)

  expect(await screen.findByRole('heading', { name: 'Cartagena de Indias' })).toBeTruthy()
  expect(screen.getByText('Caribe, Colombia')).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'Medellín' })).toBeTruthy()
  expect(screen.getByText('Colombia')).toBeTruthy()
  expect(screen.queryByText(/undefined|null/)).toBeNull()
})

test('sin destinos muestra un estado vacío', async () => {
  const listar = vi.fn().mockResolvedValue({ items: [], error: '' })
  render(<DestinosPage listar={listar} listarGuias={sinGuias()} />)

  expect(await screen.findByText('Todavía no hay destinos registrados.')).toBeTruthy()
})

test('si los destinos no cargan muestra el error y no el estado vacío', async () => {
  const listar = vi.fn().mockResolvedValue({
    items: [],
    error: 'No se pudieron cargar los destinos. Inténtalo de nuevo en un momento.',
  })
  render(<DestinosPage listar={listar} listarGuias={sinGuias()} />)

  expect(await screen.findByRole('alert')).toBeTruthy()
  expect(screen.queryByText('Todavía no hay destinos registrados.')).toBeNull()
})

test('muestra el promedio y "Ver reseñas" despliega las reseñas del destino', async () => {
  const listar = vi.fn().mockResolvedValue({
    items: [
      {
        id: 'destino-1',
        nombre: 'Cartagena de Indias',
        descripcion: 'Ciudad amurallada.',
        ubicacion: { pais: 'Colombia' },
        calificacion_promedio: 4.333,
        total_resenas: 3,
      },
    ],
    error: '',
  })
  const renderResenas = vi.fn((destino) => <p>Reseñas de {destino.nombre}</p>)
  render(<DestinosPage listar={listar} listarGuias={sinGuias()} renderResenas={renderResenas} />)

  expect((await screen.findByText(/3 reseñas/)).textContent).toBe('★★★★☆4,3 · 3 reseñas')
  const boton = screen.getByRole('button', { name: 'Ver reseñas' })
  expect(boton.getAttribute('aria-expanded')).toBe('false')

  fireEvent.click(boton)

  expect(screen.getByText('Reseñas de Cartagena de Indias')).toBeTruthy()
  expect(renderResenas).toHaveBeenCalledWith(expect.objectContaining({ id: 'destino-1' }))
  expect(screen.getByRole('button', { name: 'Ocultar reseñas' }).getAttribute('aria-expanded')).toBe('true')
})

test('una foto que está en dos guías se muestra una vez y con el crédito del autor', async () => {
  const listar = vi.fn().mockResolvedValue({
    items: [{ id: 'destino-1', nombre: 'Medellín', descripcion: 'Ciudad.', ubicacion: { pais: 'Colombia' } }],
    error: '',
  })
  const foto = {
    id: 'foto-1',
    miniatura: 'https://cdn.ejemplo.com/mini.jpg',
    url: 'https://cdn.ejemplo.com/botero.jpg',
    pie: 'Plaza Botero',
    autor: 'José Luiz',
    licencia: 'CC BY-SA 4.0',
  }
  const listarGuias = vi.fn().mockResolvedValue({
    items: [
      { id: 'g-es', titulo: 'Medellín: Ver', destino: { id: 'destino-1' }, imagenes: [foto] },
      { id: 'g-en', titulo: 'Medellín: See', destino: { id: 'destino-1' }, imagenes: [foto] },
    ],
    error: '',
  })
  render(<DestinosPage listar={listar} listarGuias={listarGuias} />)

  expect(await screen.findAllByRole('img', { name: 'Plaza Botero' })).toHaveLength(1)
  expect(screen.getByText('Foto: José Luiz · CC BY-SA 4.0')).toBeTruthy()
})

const dosDestinos = () =>
  vi.fn().mockResolvedValue({
    items: [
      { id: 'd1', nombre: 'Salento', descripcion: 'Pueblo cafetero.', ubicacion: { pais: 'Colombia' } },
      { id: 'd2', nombre: 'Leticia', descripcion: 'Puerta de la selva.', ubicacion: { pais: 'Colombia' } },
    ],
    error: '',
  })

const guiaConFotos = (imagenes) =>
  vi.fn().mockResolvedValue({
    items: [{ id: 'g1', titulo: 'Salento: Ver', destino: { id: 'd1' }, imagenes }],
    error: '',
  })

const cocora = {
  id: 'f1',
  miniatura: 'https://cdn.ejemplo.com/a-mini.jpg',
  url: 'https://cdn.ejemplo.com/a.jpg',
  pie: 'Valle de Cocora',
}
const palma = {
  id: 'f2',
  miniatura: 'https://cdn.ejemplo.com/b-mini.jpg',
  url: 'https://cdn.ejemplo.com/b.jpg',
  pie: 'Palma de cera',
}

test('con un destino elegido muestra solo ese y ofrece ver todos', async () => {
  const onVerTodos = vi.fn()
  render(<DestinosPage listar={dosDestinos()} listarGuias={sinGuias()} destinoId="d2" onVerTodos={onVerTodos} />)

  expect(await screen.findByRole('heading', { name: 'Leticia' })).toBeTruthy()
  expect(screen.queryByRole('heading', { name: 'Salento' })).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Ver todos los destinos' }))
  expect(onVerTodos).toHaveBeenCalledTimes(1)
})

test('cada destino lleva a sus guías y, si tiene, a sus fotos', async () => {
  const onVerGuias = vi.fn()
  const onVerFotos = vi.fn()
  render(
    <DestinosPage
      listar={dosDestinos()}
      listarGuias={guiaConFotos([cocora])}
      onVerGuias={onVerGuias}
      onVerFotos={onVerFotos}
    />,
  )

  fireEvent.click(await screen.findByRole('button', { name: 'Guías de Salento' }))
  fireEvent.click(screen.getByRole('button', { name: 'Fotos de Salento' }))

  expect(onVerGuias).toHaveBeenCalledWith(expect.objectContaining({ id: 'd1' }))
  expect(onVerFotos).toHaveBeenCalledWith(expect.objectContaining({ id: 'd1' }))
  expect(screen.getByRole('button', { name: 'Guías de Leticia' })).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Fotos de Leticia' })).toBeNull()
})

test('con varias fotos, las miniaturas cambian la foto grande', async () => {
  render(<DestinosPage listar={dosDestinos()} listarGuias={guiaConFotos([cocora, palma])} />)

  expect((await screen.findByRole('img', { name: 'Valle de Cocora' })).getAttribute('src')).toBe(cocora.url)
  const segunda = screen.getByRole('button', { name: 'Ver foto: Palma de cera' })
  expect(segunda.getAttribute('aria-pressed')).toBe('false')

  fireEvent.click(segunda)

  expect(screen.getByRole('img', { name: 'Palma de cera' }).getAttribute('src')).toBe(palma.url)
  expect(screen.queryByRole('img', { name: 'Valle de Cocora' })).toBeNull()
  expect(segunda.getAttribute('aria-pressed')).toBe('true')
})

test('si falla, "Reintentar" vuelve a pedir los destinos', async () => {
  const listar = vi
    .fn()
    .mockResolvedValueOnce({ items: [], error: 'No se pudieron cargar los destinos.' })
    .mockResolvedValueOnce({
      items: [{ id: 'd1', nombre: 'Salento', descripcion: 'Pueblo.', ubicacion: { pais: 'Colombia' } }],
      error: '',
    })
  render(<DestinosPage listar={listar} listarGuias={sinGuias()} />)

  await screen.findByRole('alert')
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

  expect(await screen.findByRole('heading', { name: 'Salento' })).toBeTruthy()
  expect(screen.queryByRole('alert')).toBeNull()
  expect(listar).toHaveBeenCalledTimes(2)
})

test('la pantalla no muestra identificadores', async () => {
  const { container } = render(<DestinosPage listar={dosDestinos()} listarGuias={guiaConFotos([cocora])} />)

  await screen.findByRole('heading', { name: 'Salento' })
  expect(container.textContent).not.toMatch(/\bd1\b|\bd2\b|\bg1\b|\bf1\b/)
})
