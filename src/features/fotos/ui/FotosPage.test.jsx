import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { FotosPage } from './FotosPage.jsx'

const palma = { id: 'f1', url: 'https://cdn.ejemplo.com/palma.jpg', miniatura: 'https://cdn.ejemplo.com/palma-mini.jpg', pie: 'Palma de cera', autor: 'Bernard Gagnon', licencia: 'CC BY-SA 4.0' }
const muralla = { id: 'f2', url: 'https://cdn.ejemplo.com/muralla.jpg', miniatura: 'https://cdn.ejemplo.com/muralla-mini.jpg', pie: 'Murallas', autor: 'Ana', licencia: 'CC0' }
const listarGuias = () =>
  vi.fn().mockResolvedValue({
    items: [
      { id: 'g-es', titulo: 'Salento: Ver', destino: { id: 'd1', nombre: 'Salento' }, imagenes: [palma] },
      { id: 'g-en', titulo: 'Salento: See', destino: { id: 'd1', nombre: 'Salento' }, imagenes: [palma] },
      { id: 'g-c', titulo: 'Cartagena: Ver', destino: { id: 'd2', nombre: 'Cartagena de Indias' }, imagenes: [muralla] },
    ],
    error: '',
  })

test('muestra cada foto una vez, con su autor y su licencia', async () => {
  render(<FotosPage listarGuias={listarGuias()} />)

  expect(await screen.findAllByRole('img')).toHaveLength(2)
  expect(screen.getByRole('img', { name: 'Palma de cera' }).getAttribute('src')).toBe(palma.miniatura)
  expect(screen.getByText('Foto: Bernard Gagnon · CC BY-SA 4.0')).toBeTruthy()
  expect(screen.getByText('Foto: Ana · CC0')).toBeTruthy()
  expect(screen.getByText('2 fotos')).toBeTruthy()
})

test('cada foto lleva a su guía y a su destino', async () => {
  const onVerGuia = vi.fn()
  const onVerDestino = vi.fn()
  const { container } = render(<FotosPage listarGuias={listarGuias()} onVerGuia={onVerGuia} onVerDestino={onVerDestino} />)

  const tarjeta = (await screen.findByRole('img', { name: 'Murallas' })).closest('figure')
  fireEvent.click(within(tarjeta).getByRole('button', { name: 'Ver la guía' }))
  fireEvent.click(within(tarjeta).getByRole('button', { name: 'Cartagena de Indias' }))

  expect(onVerGuia).toHaveBeenCalledWith('g-c')
  expect(onVerDestino).toHaveBeenCalledWith('d2')
  expect(container.textContent).not.toMatch(/g-es|g-c|\bd1\b|\bf1\b/)
})

test('el filtro por destino reduce la galería', async () => {
  render(<FotosPage listarGuias={listarGuias()} />)
  await screen.findAllByRole('img')

  fireEvent.change(screen.getByLabelText('Destino'), {
    target: { value: 'd1' },
  })

  expect(screen.getAllByRole('img')).toHaveLength(1)
  expect(screen.getByRole('img', { name: 'Palma de cera' })).toBeTruthy()
  expect(screen.getByText('1 foto')).toBeTruthy()
})

test('viniendo de una guía muestra solo sus fotos y ofrece ver todas', async () => {
  const onVerTodas = vi.fn()
  render(<FotosPage listarGuias={listarGuias()} guiaId="g-c" onVerTodas={onVerTodas} />)

  expect(await screen.findAllByRole('img')).toHaveLength(1)
  expect(screen.getByText('Fotos de una guía')).toBeTruthy()
  expect(screen.queryByLabelText('Destino')).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Ver todas las fotos' }))
  expect(onVerTodas).toHaveBeenCalledTimes(1)
})

test('viniendo del buscador muestra en grande la foto encontrada', async () => {
  render(<FotosPage listarGuias={listarGuias()} fotoUrl={palma.url} />)

  expect((await screen.findByRole('img', { name: 'Palma de cera' })).getAttribute('src')).toBe(palma.url)
  expect(screen.getAllByRole('img')).toHaveLength(1)
  expect(screen.getByText('La foto que encontraste')).toBeTruthy()
})

test('carga, vacío y error', async () => {
  const pedir = vi
    .fn()
    .mockResolvedValueOnce({ items: [], error: 'No se pudieron cargar las fotos.' })
    .mockResolvedValueOnce({ items: [], error: '' })
  render(<FotosPage listarGuias={pedir} />)

  expect(screen.getByRole('status').textContent).toBe('Cargando fotos…')
  expect((await screen.findByRole('alert')).textContent).toBe('No se pudieron cargar las fotos.')

  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(await screen.findByText('No hay fotos para mostrar.')).toBeTruthy()
})
