import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { ListaReservas, ReservasPage } from './ReservasPage.jsx'

const reserva = {
  id: 'reserva-1',
  usuario_id: 'usuario-7',
  agente_id: 'agente-2',
  paquete_id: 'paquete-9',
  paquete_nombre: 'Cartagena Colonial',
  fecha_viaje: '2027-02-12',
  estado: 'confirmada',
  total: 3700000,
  saldo_pendiente: 1850000,
  pasajeros: [{ nombre: 'Laura' }, { nombre: 'Mateo' }],
  pagos: [{ fecha: '2026-11-20', monto: 1850000, metodo: 'pse' }],
}

const sinEspacios = (texto) => texto.replace(/\s/g, ' ')

test('carga sola y muestra paquete, fecha de viaje, estado y montos', async () => {
  const listar = vi.fn().mockResolvedValue({ items: [reserva], error: '' })
  render(<ReservasPage listar={listar} />)

  expect(await screen.findByRole('heading', { name: 'Cartagena Colonial' })).toBeTruthy()
  expect(screen.getByText('12 de febrero de 2027').getAttribute('datetime')).toBe('2027-02-12')
  expect(screen.getByText('confirmada').className).toContain('estado-confirmada')
  expect(sinEspacios(screen.getByText(/3\.700\.000/).textContent)).toBe('$ 3.700.000')
  expect(sinEspacios(screen.getByText(/^\$\s1\.850\.000$/).textContent)).toBe('$ 1.850.000')
  expect(screen.queryByText(/undefined/)).toBeNull()
  expect(listar).toHaveBeenCalledTimes(1)
})

test('los pagos de la reserva se despliegan con fecha, método y monto', async () => {
  render(<ReservasPage listar={vi.fn().mockResolvedValue({ items: [reserva], error: '' })} />)

  const pagos = (await screen.findByText('1 pago registrado')).closest('details')
  expect(pagos.open).toBe(false)
  expect(sinEspacios(pagos.querySelector('li').textContent)).toBe('20 de noviembre de 2026 · PSE · $ 1.850.000')
})

test('sin reservas muestra un estado vacío', async () => {
  const listar = vi.fn().mockResolvedValue({ items: [], error: '' })
  render(<ReservasPage listar={listar} />)

  expect(await screen.findByText('Todavía no hay reservas registradas.')).toBeTruthy()
})

test('si las reservas no cargan muestra el mensaje y deja reintentar', async () => {
  const listar = vi
    .fn()
    .mockResolvedValueOnce({ items: [], error: 'No se pudieron cargar las reservas.' })
    .mockResolvedValueOnce({ items: [reserva], error: '' })
  render(<ReservasPage listar={listar} />)

  expect((await screen.findByRole('alert')).textContent).toBe('No se pudieron cargar las reservas.')
  expect(screen.queryByText('Todavía no hay reservas registradas.')).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(await screen.findByRole('heading', { name: 'Cartagena Colonial' })).toBeTruthy()
})

test('desde una reserva se abre su paquete, la cuenta del cliente y su agente', async () => {
  const onVerPaquete = vi.fn()
  const onVerCuenta = vi.fn()
  const renderAgente = vi.fn((agenteId) => <button type="button">Agente {agenteId}</button>)
  const listar = vi.fn().mockResolvedValue({ items: [reserva], error: '' })
  render(
    <ReservasPage listar={listar} onVerPaquete={onVerPaquete} onVerCuenta={onVerCuenta} renderAgente={renderAgente} />,
  )

  fireEvent.click(await screen.findByRole('button', { name: 'Ver paquete' }))
  fireEvent.click(screen.getByRole('button', { name: 'Cuenta del cliente' }))

  expect(onVerPaquete).toHaveBeenCalledWith('paquete-9')
  expect(onVerCuenta).toHaveBeenCalledWith('usuario-7')
  expect(renderAgente).toHaveBeenCalledWith('agente-2')
  expect(screen.getByRole('button', { name: 'Agente agente-2' })).toBeTruthy()
})

test('los identificadores sirven para navegar y no se muestran', async () => {
  const { container } = render(
    <ReservasPage listar={vi.fn().mockResolvedValue({ items: [reserva], error: '' })} onVerPaquete={vi.fn()} onVerCuenta={vi.fn()} />,
  )

  await screen.findByRole('heading', { name: 'Cartagena Colonial' })
  expect(container.textContent).not.toMatch(/reserva-1|usuario-7|agente-2|paquete-9/)
})

test('con una reserva elegida muestra solo esa y ofrece ver todas', async () => {
  const listar = vi.fn()
  const obtener = vi.fn().mockResolvedValue({ reserva, error: '' })
  const onVerTodas = vi.fn()
  render(<ReservasPage listar={listar} obtener={obtener} reservaId="reserva-1" onVerTodas={onVerTodas} />)

  expect(screen.getByRole('status').textContent).toBe('Cargando la reserva…')
  expect(await screen.findByRole('heading', { name: 'Cartagena Colonial' })).toBeTruthy()
  expect(screen.getByRole('heading', { level: 1, name: 'Reserva' })).toBeTruthy()
  expect(obtener).toHaveBeenCalledWith('reserva-1')
  expect(listar).not.toHaveBeenCalled()

  fireEvent.click(screen.getByRole('button', { name: 'Ver todas las reservas' }))
  expect(onVerTodas).toHaveBeenCalledTimes(1)
})

test('una reserva que ya no existe avisa', async () => {
  const obtener = vi.fn().mockResolvedValue({ reserva: null, error: 'Esa reserva ya no existe.' })
  render(<ReservasPage listar={vi.fn()} obtener={obtener} reservaId="x" />)

  expect((await screen.findByRole('alert')).textContent).toBe('Esa reserva ya no existe.')
})

test('la lista de una cuenta pide solo las reservas de esa cuenta', async () => {
  const listar = vi.fn().mockResolvedValue({ items: [], error: '' })
  render(<ListaReservas listar={listar} usuarioId="usuario-7" vacio="Todavía no tienes reservas." />)

  expect(await screen.findByText('Todavía no tienes reservas.')).toBeTruthy()
  expect(listar).toHaveBeenCalledWith('usuario-7')
})
