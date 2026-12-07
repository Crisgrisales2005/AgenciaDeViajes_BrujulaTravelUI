import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App.jsx'

// Recorridos completos por la navegación, con el backend simulado.
// Los identificadores tienen la forma real (24 caracteres) para comprobar que nunca se muestran.
const DEMO = '6b0c5ca462b5e2cb5e9e39d0'
const CLIENTE = 'cfe4986a945055fb75e31065'
const AGENTE = 'b9df44b23d2bd8407ed05c6e'
const PAQUETE = '5ad0079195bef6cc7741b982'
const CARTAGENA = '6b0c5ca462b5e2cb5e9e39cc'
const LETICIA = '6b0c71ad0e2868104e0d1a61'
const GUIA = '00c74320aa626c0fe5e06ef7'
const RESERVA = 'e86b2cf2b0b8cd65ae6e4dd4'
const FOTO = '5a4d493809f295534b947b8f'

const reserva = {
  id: RESERVA,
  usuario_id: CLIENTE,
  agente_id: AGENTE,
  paquete_id: PAQUETE,
  paquete_nombre: 'Cartagena Colonial',
  fecha_viaje: '2027-02-12',
  estado: 'confirmada',
  total: 3700000,
  total_pagado: 0,
  saldo_pendiente: 3700000,
  pasajeros: [{ nombre: 'Laura', documento: 'CC-1' }],
  pagos: [],
}
const paquete = {
  id: PAQUETE,
  nombre: 'Cartagena Colonial',
  descripcion: 'Ciudad amurallada y playas.',
  duracion: 1,
  precio: 1850000,
  cupos: 8,
  fecha_viaje: '2027-02-12',
  destinos: [{ destino_id: CARTAGENA, nombre: 'Cartagena de Indias' }],
  hoteles: [{ hotel_id: 'aaaaaaaaaaaaaaaaaaaaaaaa', nombre: 'Hotel Casa Murallas' }],
  itinerario: [{ dia: 1, titulo: 'Llegada', actividades: [{ hora: '09:30', nombre: 'Traslado al hotel' }] }],
  transportes: [{ tipo: 'aereo', lugar_origen: 'Bogotá', lugar_destino: 'Cartagena', proveedor_id: 'bbbbbbbbbbbbbbbbbbbbbbbb' }],
}
const foto = {
  id: FOTO,
  miniatura: 'https://cdn.ejemplo.com/muralla-mini.jpg',
  url: 'https://cdn.ejemplo.com/muralla.jpg',
  pie: 'Murallas de Cartagena',
  autor: 'Ana',
  licencia: 'CC BY-SA 4.0',
}
const guiaEnLista = { id: GUIA, titulo: 'Cartagena: Ver', destino: { id: CARTAGENA, nombre: 'Cartagena de Indias' }, imagenes: [foto] }
const guiaCompleta = {
  ...guiaEnLista,
  idioma: 'es',
  fecha: '2022-08-23',
  contenido: 'El centro amurallado se recorre a pie.',
  etiquetas: ['historia'],
  fuente: { nombre: 'Wikivoyage (es)', url: 'https://es.wikivoyage.org/wiki/Cartagena', licencia: 'CC BY-SA 4.0' },
}

const respuestas = {
  '/api/reservas': [reserva],
  [`/api/reservas/${RESERVA}`]: reserva,
  [`/api/paquetes/${PAQUETE}`]: paquete,
  '/api/destinos': [
    { id: CARTAGENA, nombre: 'Cartagena de Indias', descripcion: 'Ciudad amurallada.', ubicacion: { pais: 'Colombia', region: 'Caribe' } },
    { id: LETICIA, nombre: 'Leticia', descripcion: 'Puerta de la selva.', ubicacion: { pais: 'Colombia', region: 'Amazonía' } },
  ],
  '/api/guias?con_imagenes=true&limit=100': [guiaEnLista],
  '/api/guias?skip=0&limit=100': [guiaEnLista],
  [`/api/guias/${GUIA}`]: guiaCompleta,
  '/api/reportes/ventas': [{ agente_id: AGENTE, codigo: 'AG-001', nombre: 'Marcela Ríos', numero_reservas: 3, total_vendido: 10700000 }],
  [`/api/agentes/${AGENTE}/soluciones`]: [],
  [`/api/usuarios/${DEMO}/reservas`]: [reserva],
  [`/api/usuarios/${DEMO}/incidentes`]: [
    {
      id: 'eb70ca632824928c7846e2be',
      reserva_id: RESERVA,
      tipo: 'pago',
      descripcion: 'El enlace de pago expiró.',
      prioridad: 'media',
      estado: 'resuelto',
      fecha_reporte: '2026-11-16',
      solucion: { agente_id: AGENTE, descripcion: 'Se envió un enlace nuevo.', fecha: '2026-11-17' },
    },
  ],
  [`/api/usuarios/${DEMO}/historial`]: [{ consulta: '¿Qué hago en Cartagena?', respuesta: 'Recorre el centro.', fecha: '2026-11-29T18:54:15' }],
  [`/api/usuarios/${CLIENTE}/reservas`]: [],
  [`/api/usuarios/${CLIENTE}/incidentes`]: [],
  [`/api/usuarios/${CLIENTE}/historial`]: [],
}

let pedidas

beforeEach(() => {
  window.history.replaceState(null, '', '/')
  pedidas = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) => {
      const ruta = String(url).replace('http://localhost:3000', '')
      pedidas.push(ruta)
      const existe = ruta in respuestas
      return { ok: existe, status: existe ? 200 : 404, json: async () => respuestas[ruta] }
    }),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const mapa = () => screen.getByRole('navigation', { name: 'Secciones' })
const abrirDesdeInicio = (nombre) => fireEvent.click(within(mapa()).getByRole('button', { name: new RegExp(`^${nombre}`) }))
const volver = () => fireEvent.click(screen.getByRole('button', { name: /Volver/ }))

test('Inicio solo muestra la marca y las secciones, y no pide datos', () => {
  render(<App />)

  expect(screen.getByRole('heading', { level: 1, name: 'Brújula Travel' })).toBeTruthy()
  expect(within(mapa()).getAllByRole('button')).toHaveLength(10)
  expect(screen.queryByRole('banner')).toBeNull()
  expect(pedidas).toEqual([])
})

test('las tarjetas de Inicio y el menú abren las secciones', () => {
  render(<App />)

  abrirDesdeInicio('Asistente')
  expect(screen.getByRole('heading', { name: 'Asistente' })).toBeTruthy()

  fireEvent.click(within(mapa()).getByRole('button', { name: 'Buscador' }))
  expect(screen.getByRole('heading', { name: 'Buscador' })).toBeTruthy()
  expect(screen.getByRole('group', { name: 'Qué quieres encontrar' })).toBeTruthy()
  expect(screen.getByLabelText('Idioma')).toBeTruthy()
  expect(screen.getByLabelText('Etiquetas')).toBeTruthy()
  expect(within(mapa()).getByRole('button', { name: 'Buscador' }).getAttribute('aria-current')).toBe('page')
})

test('de una reserva a su paquete y de ahí a un destino; «Volver» deshace el camino', async () => {
  render(<App />)

  abrirDesdeInicio('Reservas')
  fireEvent.click(await screen.findByRole('button', { name: 'Ver paquete' }))

  expect(await screen.findByText('Ciudad amurallada y playas.')).toBeTruthy()
  expect(screen.getByRole('heading', { level: 1, name: 'Cartagena Colonial' })).toBeTruthy()
  expect(pedidas).toContain(`/api/paquetes/${PAQUETE}`)
  expect(within(mapa()).getByRole('button', { name: 'Reservas' }).getAttribute('aria-current')).toBe('page')
  expect(window.location.hash).toBe('#/paquete')

  fireEvent.click(screen.getByRole('button', { name: 'Cartagena de Indias' }))

  expect(await screen.findByRole('heading', { level: 2, name: 'Cartagena de Indias' })).toBeTruthy()
  expect(screen.getByRole('heading', { level: 1, name: 'Destinos' })).toBeTruthy()
  expect(screen.queryByRole('heading', { level: 2, name: 'Leticia' })).toBeNull()

  volver()
  expect(await screen.findByText('Ciudad amurallada y playas.')).toBeTruthy()

  volver()
  expect(await screen.findByRole('heading', { level: 1, name: 'Reservas' })).toBeTruthy()

  volver()
  expect(await screen.findByRole('heading', { level: 1, name: 'Brújula Travel' })).toBeTruthy()
})

test('de una reserva a la cuenta de su cliente y a su agente', async () => {
  render(<App />)

  abrirDesdeInicio('Reservas')
  fireEvent.click(await screen.findByRole('button', { name: 'Cuenta del cliente' }))

  expect(await screen.findByText('Este cliente todavía no tiene reservas.')).toBeTruthy()
  expect(screen.getByRole('heading', { level: 1, name: 'Cuenta del cliente' })).toBeTruthy()
  expect(pedidas).toContain(`/api/usuarios/${CLIENTE}/reservas`)
  expect(pedidas).toContain(`/api/usuarios/${CLIENTE}/incidentes`)

  volver()
  fireEvent.click(await screen.findByRole('button', { name: 'Agente: Marcela Ríos' }))

  expect(await screen.findByRole('heading', { level: 1, name: 'Marcela Ríos' })).toBeTruthy()
  expect(pedidas).toContain(`/api/agentes/${AGENTE}/soluciones`)
})

test('Mi cuenta reúne reservas, incidentes y consultas, y de un incidente se llega a su reserva', async () => {
  render(<App />)

  abrirDesdeInicio('Mi cuenta')

  expect(await screen.findByText('El enlace de pago expiró.')).toBeTruthy()
  expect(await screen.findByText('¿Qué hago en Cartagena?')).toBeTruthy()
  expect(within(screen.getByRole('region', { name: 'Mis reservas' })).getByRole('heading', { name: 'Cartagena Colonial' })).toBeTruthy()
  expect(pedidas).toEqual(expect.arrayContaining([`/api/usuarios/${DEMO}/reservas`, `/api/usuarios/${DEMO}/incidentes`, `/api/usuarios/${DEMO}/historial`]))

  fireEvent.click(screen.getByRole('button', { name: 'Ver la reserva' }))

  expect(await screen.findByRole('heading', { level: 1, name: 'Reserva' })).toBeTruthy()
  expect(await screen.findByRole('heading', { level: 2, name: 'Cartagena Colonial' })).toBeTruthy()
  expect(pedidas).toContain(`/api/reservas/${RESERVA}`)
})

test('de una guía se llega a su destino y a sus fotos, y la marca devuelve a Inicio', async () => {
  render(<App />)

  abrirDesdeInicio('Guías')
  fireEvent.click(await screen.findByRole('button', { name: /Cartagena: Ver/ }))

  expect(await screen.findByText('El centro amurallado se recorre a pie.')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Ver estas fotos en Fotos' }))

  expect(await screen.findByText('Fotos de una guía')).toBeTruthy()
  expect(screen.getByRole('heading', { level: 1, name: 'Fotos' })).toBeTruthy()
  fireEvent.click(await screen.findByRole('button', { name: 'Cartagena de Indias' }))

  expect(await screen.findByRole('heading', { level: 2, name: 'Cartagena de Indias' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: /Brújula Travel, ir a Inicio/ }))

  expect(screen.getByRole('heading', { level: 1, name: 'Brújula Travel' })).toBeTruthy()
  expect(window.location.hash).toBe('#/inicio')
})

test('Paquetes no tiene listado: su tarjeta abre Reservas', async () => {
  render(<App />)

  abrirDesdeInicio('Paquetes')

  expect(screen.getByRole('heading', { level: 1, name: 'Reservas' })).toBeTruthy()
  expect(await screen.findByRole('button', { name: 'Ver paquete' })).toBeTruthy()
})

test('ninguna pantalla muestra identificadores ni términos técnicos', async () => {
  render(<App />)
  const sinTecnicismos = () => {
    expect(document.body.textContent).not.toMatch(/[0-9a-f]{24}/)
    expect(document.body.textContent).not.toMatch(/chunk|embedding|vector|backend|MongoDB|referenciad|híbrid/i)
    expect(window.location.href).not.toMatch(/[0-9a-f]{24}/)
  }

  abrirDesdeInicio('Mi cuenta')
  await screen.findByText('El enlace de pago expiró.')
  expect(await screen.findAllByRole('button', { name: 'Agente: Marcela Ríos' })).toHaveLength(2)
  sinTecnicismos()

  fireEvent.click(within(mapa()).getByRole('button', { name: 'Incidentes' }))
  await screen.findByText('Se envió un enlace nuevo.')
  sinTecnicismos()

  fireEvent.click(within(mapa()).getByRole('button', { name: 'Agentes' }))
  await screen.findByRole('heading', { name: 'Marcela Ríos' })
  sinTecnicismos()

  fireEvent.click(within(mapa()).getByRole('button', { name: 'Fotos' }))
  await screen.findByRole('img', { name: 'Murallas de Cartagena' })
  sinTecnicismos()

  fireEvent.click(within(mapa()).getByRole('button', { name: 'Asistente' }))
  await screen.findByText('¿Qué hago en Cartagena?')
  expect(screen.queryByLabelText('Usuario')).toBeNull()
  sinTecnicismos()
})

test('el asistente y los incidentes usan la cuenta de demostración sin mostrarla', async () => {
  render(<App />)

  abrirDesdeInicio('Incidentes')
  expect(await screen.findByRole('heading', { name: 'Pago' })).toBeTruthy()
  expect(pedidas).toContain(`/api/usuarios/${DEMO}/incidentes`)
  expect(screen.queryByRole('textbox')).toBeNull()
})

test('la dirección con el nombre de una sección la abre directamente', async () => {
  window.history.replaceState(null, '', '/#/destinos')
  render(<App />)

  expect(screen.getByRole('heading', { level: 1, name: 'Destinos' })).toBeTruthy()
  expect(await screen.findByRole('heading', { level: 2, name: 'Leticia' })).toBeTruthy()

  volver()
  expect(screen.getByRole('heading', { level: 1, name: 'Brújula Travel' })).toBeTruthy()
})
