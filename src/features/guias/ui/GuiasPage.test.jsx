import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { GuiasPage } from './GuiasPage.jsx'

const guias = [
  { id: 'g2', titulo: 'Salento: Ver', destino: { id: 'd1', nombre: 'Salento' }, imagenes: [{ id: 'f1' }, { id: 'f2' }] },
  { id: 'g1', titulo: 'Salento: Comer', destino: { id: 'd1', nombre: 'Salento' }, imagenes: [] },
  { id: 'g3', titulo: 'Cali: Do', destino: { id: 'd2', nombre: 'Cali' }, imagenes: [{ id: 'f3' }] },
]
const listar = () => vi.fn().mockResolvedValue({ items: guias, error: '' })

test('agrupa las guías por destino, en orden alfabético', async () => {
  render(<GuiasPage listar={listar()} />)

  const salento = await screen.findByRole('region', { name: 'Guías de Salento' })
  expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Cali', 'Salento'])
  expect(within(salento).getAllByRole('button').map((b) => b.textContent)).toEqual(['Salento: Comer', 'Salento: Ver2 fotos'])
  expect(within(salento).getByText('2 guías')).toBeTruthy()
  expect(within(screen.getByRole('region', { name: 'Guías de Cali' })).getByText('1 foto')).toBeTruthy()
})

test('abrir una guía y ver su destino usan el identificador sin mostrarlo', async () => {
  const onAbrir = vi.fn()
  const onVerDestino = vi.fn()
  const { container } = render(<GuiasPage listar={listar()} onAbrir={onAbrir} onVerDestino={onVerDestino} />)

  fireEvent.click(await screen.findByRole('button', { name: /Salento: Ver/ }))
  fireEvent.click(within(screen.getByRole('region', { name: 'Guías de Cali' })).getByRole('button', { name: 'Ver el destino' }))

  expect(onAbrir).toHaveBeenCalledWith('g2')
  expect(onVerDestino).toHaveBeenCalledWith('d2')
  expect(container.querySelector('main, section').textContent).not.toMatch(/\bg[123]\b|\bd[12]\b/)
})

test('entra con el destino elegido y el filtro permite cambiarlo', async () => {
  render(<GuiasPage listar={listar()} destinoId="d2" />)

  expect(await screen.findByRole('heading', { level: 2, name: 'Cali' })).toBeTruthy()
  expect(screen.queryByRole('heading', { level: 2, name: 'Salento' })).toBeNull()
  expect(screen.getByLabelText('Destino').value).toBe('d2')

  fireEvent.change(screen.getByLabelText('Destino'), { target: { value: '' } })
  expect(screen.getByRole('heading', { level: 2, name: 'Salento' })).toBeTruthy()
})

test('carga, vacío y error con reintento', async () => {
  const pedir = vi
    .fn()
    .mockResolvedValueOnce({ items: [], error: 'No se pudieron cargar las guías.' })
    .mockResolvedValueOnce({ items: [], error: '' })
  render(<GuiasPage listar={pedir} />)

  expect(screen.getByRole('status').textContent).toBe('Cargando guías…')
  expect((await screen.findByRole('alert')).textContent).toBe('No se pudieron cargar las guías.')
  expect(screen.queryByText('Todavía no hay guías publicadas.')).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(await screen.findByText('Todavía no hay guías publicadas.')).toBeTruthy()
})
