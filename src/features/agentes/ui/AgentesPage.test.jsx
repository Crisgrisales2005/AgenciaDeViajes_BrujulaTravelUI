import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { AgentePage } from './AgentePage.jsx'
import { AgentesPage } from './AgentesPage.jsx'
import { NombreAgente } from './NombreAgente.jsx'

const marcela = { id: 'a1', codigo: 'AG-001', nombre: 'Marcela Ríos', reservas: 3, totalVendido: 10700000 }
const andres = { id: 'a2', codigo: 'AG-002', nombre: 'Andrés Cardona', reservas: 1, totalVendido: 0 }
const listar = () => vi.fn().mockResolvedValue({ items: [marcela, andres], error: '' })
const solucion = {
  incidente_id: 'i1',
  reserva_id: 'r8',
  tipo: 'documentacion',
  prioridad: 'baja',
  fecha_reporte: '2026-12-02',
  fecha_solucion: '2026-12-03',
  solucion: 'Se enviaron los requisitos.',
}

const sinEspacios = (texto) => texto.replace(/\s/g, ' ')

test('lista a los agentes con su código, sus ventas y el total vendido', async () => {
  const { container } = render(<AgentesPage listar={listar()} />)

  expect(screen.getByRole('status').textContent).toBe('Cargando agentes…')
  expect(await screen.findByRole('heading', { name: 'Marcela Ríos' })).toBeTruthy()
  expect(screen.getByText('AG-001')).toBeTruthy()
  expect(screen.getByText('3 reservas')).toBeTruthy()
  expect(screen.getByText('1 reserva')).toBeTruthy()
  expect(sinEspacios(screen.getByText(/10\.700\.000/).textContent)).toBe('$ 10.700.000')
  expect(container.textContent).not.toMatch(/\ba1\b|\ba2\b/)
})

test('desde un agente se abren los incidentes que resolvió', async () => {
  const onAbrir = vi.fn()
  render(<AgentesPage listar={listar()} onAbrir={onAbrir} />)

  fireEvent.click((await screen.findAllByRole('button', { name: 'Incidentes que resolvió' }))[1])

  expect(onAbrir).toHaveBeenCalledWith('a2')
})

test('sin agentes o con error lo dice', async () => {
  const pedir = vi
    .fn()
    .mockResolvedValueOnce({ items: [], error: 'No se pudieron cargar los agentes.' })
    .mockResolvedValueOnce({ items: [], error: '' })
  render(<AgentesPage listar={pedir} />)

  expect((await screen.findByRole('alert')).textContent).toBe('No se pudieron cargar los agentes.')
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(await screen.findByText('Todavía no hay agentes registrados.')).toBeTruthy()
})

test('el detalle muestra al agente y cada incidente resuelto lleva a su reserva', async () => {
  const onVerReserva = vi.fn()
  const listarSoluciones = vi.fn().mockResolvedValue({ items: [solucion], error: '' })
  const { container } = render(
    <AgentePage agenteId="a1" listar={listar()} listarSoluciones={listarSoluciones} onVerReserva={onVerReserva} />,
  )

  expect(await screen.findByRole('heading', { level: 1, name: 'Marcela Ríos' })).toBeTruthy()
  expect(listarSoluciones).toHaveBeenCalledWith('a1')
  expect(screen.getByRole('heading', { name: 'Documentación' })).toBeTruthy()
  expect(screen.getByText('Se enviaron los requisitos.')).toBeTruthy()
  expect(screen.getByText('3 de diciembre de 2026').getAttribute('datetime')).toBe('2026-12-03')

  fireEvent.click(screen.getByRole('button', { name: 'Ver la reserva' }))
  expect(onVerReserva).toHaveBeenCalledWith('r8')
  expect(container.textContent).not.toMatch(/\ba1\b|\br8\b|\bi1\b/)
})

test('un agente sin incidentes resueltos lo dice, y uno que no existe avisa', async () => {
  const { unmount } = render(
    <AgentePage agenteId="a2" listar={listar()} listarSoluciones={vi.fn().mockResolvedValue({ items: [], error: '' })} />,
  )
  expect(await screen.findByText('Este agente todavía no ha resuelto incidentes.')).toBeTruthy()
  unmount()

  render(
    <AgentePage
      agenteId="x"
      listar={listar()}
      listarSoluciones={vi.fn().mockResolvedValue({ items: [], error: 'Ese agente ya no existe.' })}
    />,
  )
  expect((await screen.findByRole('alert')).textContent).toBe('Ese agente ya no existe.')
})

test('el enlace al agente muestra su nombre y lo abre', async () => {
  const onAbrir = vi.fn()
  render(<NombreAgente agenteId="a2" listar={listar()} onAbrir={onAbrir} />)

  expect(screen.getByRole('button', { name: 'Ver el agente' })).toBeTruthy()
  fireEvent.click(await screen.findByRole('button', { name: 'Agente: Andrés Cardona' }))

  expect(onAbrir).toHaveBeenCalledWith('a2')
})
