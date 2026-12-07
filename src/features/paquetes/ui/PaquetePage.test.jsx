import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { PaquetePage } from './PaquetePage.jsx'

const paquete = {
  id: 'paquete-1',
  nombre: 'Cartagena Colonial',
  descripcion: 'Ciudad amurallada y playas.',
  duracion: 2,
  precio: 1850000,
  cupos: 0,
  fecha_viaje: '2027-02-12',
  destinos: [{ destino_id: 'd1', nombre: 'Cartagena de Indias' }],
  hoteles: [{ hotel_id: 'h1', nombre: 'Hotel Casa Murallas' }],
  itinerario: [
    {
      dia: 1,
      titulo: 'Llegada',
      actividades: [
        { hora: '09:30', nombre: 'Traslado al hotel' },
        { hora: '15:00', nombre: 'Recorrido por la muralla', descripcion: 'Con guía local' },
      ],
    },
    { dia: 2, titulo: 'Islas del Rosario', actividades: [{ hora: '08:00', nombre: 'Lancha a las islas' }] },
  ],
  transportes: [
    { tipo: 'aereo', lugar_origen: 'Bogotá', lugar_destino: 'Cartagena', proveedor_id: 'p1' },
    { tipo: 'maritimo', lugar_origen: 'Muelle de la Bodeguita', lugar_destino: 'Isla Grande', proveedor_id: 'p2' },
  ],
}

test('muestra el itinerario por día, en orden, y los transportes', async () => {
  const obtener = vi.fn().mockResolvedValue({ paquete, error: '' })
  render(<PaquetePage paqueteId="paquete-1" obtener={obtener} />)

  expect(await screen.findByRole('heading', { level: 1, name: 'Cartagena Colonial' })).toBeTruthy()
  expect(obtener).toHaveBeenCalledWith('paquete-1')
  const dias = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
  expect(dias).toEqual(['Día 1: Llegada', 'Día 2: Islas del Rosario'])
  expect(screen.getByText(/Recorrido por la muralla — Con guía local/)).toBeTruthy()
  const transportes = screen.getByRole('heading', { name: 'Transportes' }).nextElementSibling
  expect(within(transportes).getAllByRole('listitem').map((li) => li.textContent)).toEqual([
    'Aéreo: Bogotá → Cartagena',
    'Marítimo: Muelle de la Bodeguita → Isla Grande',
  ])
  expect(screen.getByText(/Sin cupos disponibles/)).toBeTruthy()
})

test('sin itinerario ni transportes muestra estados vacíos', async () => {
  const obtener = vi.fn().mockResolvedValue({ paquete: { ...paquete, itinerario: [], transportes: [] }, error: '' })
  render(<PaquetePage paqueteId="paquete-1" obtener={obtener} />)

  expect(await screen.findByText('Este paquete todavía no tiene itinerario.')).toBeTruthy()
  expect(screen.getByText('Este paquete no incluye transportes.')).toBeTruthy()
})

test('mientras carga lo indica y si falla muestra el error', async () => {
  const obtener = vi.fn().mockResolvedValue({ paquete: null, error: 'Ese paquete ya no existe.' })
  render(<PaquetePage paqueteId="x" obtener={obtener} />)

  expect(screen.getByRole('status').textContent).toBe('Cargando paquete…')
  expect((await screen.findByRole('alert')).textContent).toBe('Ese paquete ya no existe.')
  expect(screen.queryByRole('status')).toBeNull()
})

test('cada destino del paquete lleva a su destino y los hoteles solo se nombran', async () => {
  const onVerDestino = vi.fn()
  render(
    <PaquetePage
      paqueteId="paquete-1"
      obtener={vi.fn().mockResolvedValue({ paquete, error: '' })}
      onVerDestino={onVerDestino}
    />,
  )

  fireEvent.click(await screen.findByRole('button', { name: 'Cartagena de Indias' }))

  expect(onVerDestino).toHaveBeenCalledWith('d1')
  expect(screen.getByText('Hotel Casa Murallas')).toBeTruthy()
  expect(screen.queryByRole('button', { name: /Hotel Casa Murallas/ })).toBeNull()
})

test('muestra duración, fecha, precio por persona y ningún identificador', async () => {
  const obtener = vi.fn().mockResolvedValue({ paquete, error: '' })
  const { container } = render(<PaquetePage paqueteId="paquete-1" obtener={obtener} />)

  expect(await screen.findByText('2 días')).toBeTruthy()
  expect(screen.getByText('12 de febrero de 2027')).toBeTruthy()
  expect(screen.getByText(/1\.850\.000/)).toBeTruthy()
  expect(container.textContent).not.toMatch(/paquete-1|\bd1\b|\bh1\b|\bp1\b/)
})
