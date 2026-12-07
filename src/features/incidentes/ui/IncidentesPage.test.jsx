import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { IncidentesPage, ListaIncidentes } from './IncidentesPage.jsx'

const resuelto = {
  id: 'i1',
  reserva_id: 'r8',
  tipo: 'documentacion',
  descripcion: 'Qué documentos necesito.',
  prioridad: 'baja',
  estado: 'resuelto',
  fecha_reporte: '2026-12-02',
  solucion: { agente_id: 'a2', descripcion: 'Se enviaron los requisitos.', fecha: '2026-12-02' },
}
const abierto = {
  id: 'i2',
  reserva_id: 'r3',
  tipo: 'pago',
  descripcion: 'El enlace de pago expiró.',
  prioridad: 'media',
  estado: 'abierto',
  fecha_reporte: '2026-11-16',
}

test('carga los incidentes de la cuenta y muestra el estado de cada uno', async () => {
  const listar = vi.fn().mockResolvedValue({ items: [resuelto, abierto], error: '' })
  render(<IncidentesPage listar={listar} usuarioId="usuario-1" />)

  expect(await screen.findByRole('heading', { name: 'Documentación' })).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'Pago' })).toBeTruthy()
  expect(listar).toHaveBeenCalledWith('usuario-1')
  expect(screen.getByText('resuelto').className).toContain('estado-resuelto')
  expect(screen.getByText('abierto').className).toContain('estado-abierto')
  expect(screen.getByText('Se enviaron los requisitos.')).toBeTruthy()
  expect(screen.getAllByText('Todavía sin solución.')).toHaveLength(1)
  expect(screen.getByText('16 de noviembre de 2026').getAttribute('datetime')).toBe('2026-11-16')
})

test('no pide ni muestra el identificador de la cuenta', async () => {
  const listar = vi.fn().mockResolvedValue({ items: [resuelto], error: '' })
  const { container } = render(<IncidentesPage listar={listar} usuarioId="usuario-1" onVerReserva={vi.fn()} />)

  await screen.findByRole('heading', { name: 'Documentación' })
  expect(screen.queryByRole('textbox')).toBeNull()
  expect(container.textContent).not.toMatch(/usuario-1|\br8\b|\ba2\b|\bi1\b/)
})

test('cada incidente lleva a su reserva y, si está resuelto, al agente que lo resolvió', async () => {
  const onVerReserva = vi.fn()
  const renderAgente = vi.fn((agenteId) => <button type="button">Agente {agenteId}</button>)
  const listar = vi.fn().mockResolvedValue({ items: [resuelto, abierto], error: '' })
  render(<IncidentesPage listar={listar} usuarioId="usuario-1" onVerReserva={onVerReserva} renderAgente={renderAgente} />)

  const enlaces = await screen.findAllByRole('button', { name: 'Ver la reserva' })
  fireEvent.click(enlaces[1])

  expect(enlaces).toHaveLength(2)
  expect(onVerReserva).toHaveBeenCalledWith('r3')
  expect(renderAgente).toHaveBeenCalledTimes(1)
  expect(renderAgente).toHaveBeenCalledWith('a2')
})

test('mientras carga lo indica y si falla muestra el error', async () => {
  const listar = vi.fn().mockResolvedValue({ items: [], error: 'No se encontró esa cuenta.' })
  render(<IncidentesPage listar={listar} usuarioId="nadie" />)

  expect(screen.getByRole('status').textContent).toBe('Cargando incidentes…')
  expect((await screen.findByRole('alert')).textContent).toBe('No se encontró esa cuenta.')
  expect(screen.queryByText('Todavía no hay incidentes reportados.')).toBeNull()
})

test('sin incidentes muestra el estado vacío que le indiquen', async () => {
  const listar = vi.fn().mockResolvedValue({ items: [], error: '' })
  render(<ListaIncidentes listar={listar} usuarioId="usuario-1" vacio="No has reportado incidentes." />)

  expect(await screen.findByText('No has reportado incidentes.')).toBeTruthy()
})
