import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { RESENAS_POR_PAGINA, ResenasDestino } from './ResenasDestino.jsx'

function resenas(desde, cantidad) {
  return Array.from({ length: cantidad }, (_, i) => ({
    id: `r${desde + i}`,
    calificacion: 4,
    comentario: `Comentario ${desde + i}`,
    fecha: '2026-10-01',
  }))
}

test('carga la primera página y "Cargar más" pide la siguiente', async () => {
  const listar = vi
    .fn()
    .mockResolvedValueOnce({ items: resenas(1, RESENAS_POR_PAGINA), error: '' })
    .mockResolvedValueOnce({ items: resenas(6, 2), error: '' })
  render(<ResenasDestino destinoId="d1" nombre="Cartagena" listar={listar} />)

  expect(await screen.findByText('Comentario 1')).toBeTruthy()
  expect(listar).toHaveBeenLastCalledWith('d1', { skip: 0, limit: RESENAS_POR_PAGINA })

  fireEvent.click(screen.getByRole('button', { name: 'Cargar más reseñas' }))

  expect(await screen.findByText('Comentario 7')).toBeTruthy()
  expect(listar).toHaveBeenLastCalledWith('d1', { skip: RESENAS_POR_PAGINA, limit: RESENAS_POR_PAGINA })
  expect(screen.getAllByRole('listitem')).toHaveLength(7)
  expect(screen.queryByRole('button', { name: 'Cargar más reseñas' })).toBeNull()
})

test('muestra la calificación como estrellas y la fecha', async () => {
  const listar = vi.fn().mockResolvedValue({
    items: [{ id: 'r1', calificacion: 3, comentario: 'Bien', fecha: '2026-09-15' }],
    error: '',
  })
  render(<ResenasDestino destinoId="d1" nombre="Bogotá" listar={listar} />)

  expect((await screen.findByLabelText('3 de 5')).textContent).toBe('★★★☆☆')
  expect(screen.getByText('15 de septiembre de 2026').getAttribute('datetime')).toBe('2026-09-15')
  expect(screen.queryByRole('button', { name: 'Cargar más reseñas' })).toBeNull()
})

test('sin reseñas muestra un estado vacío', async () => {
  render(<ResenasDestino destinoId="d1" nombre="Leticia" listar={vi.fn().mockResolvedValue({ items: [], error: '' })} />)

  expect(await screen.findByText('Este destino todavía no tiene reseñas.')).toBeTruthy()
})

test('mientras carga lo indica y si falla muestra el error', async () => {
  const listar = vi.fn().mockResolvedValue({ items: [], error: 'No se pudieron cargar las reseñas.' })
  render(<ResenasDestino destinoId="d1" nombre="Cali" listar={listar} />)

  expect(screen.getByRole('status').textContent).toBe('Cargando reseñas…')
  expect((await screen.findByRole('alert')).textContent).toMatch(/reseñas/)
  expect(screen.queryByText('Este destino todavía no tiene reseñas.')).toBeNull()
})
