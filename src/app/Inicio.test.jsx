import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { Inicio } from './Inicio.jsx'
import { CAMINOS, SECCIONES } from './secciones.js'

function montar(onNavigate = vi.fn()) {
  render(<Inicio secciones={SECCIONES} caminos={CAMINOS} onNavigate={onNavigate} />)
  return { onNavigate, mapa: screen.getByRole('navigation', { name: 'Secciones' }) }
}

test('muestra la marca y una entrada por sección, sin contenido propio', () => {
  const { mapa } = montar()

  expect(screen.getByRole('heading', { level: 1, name: 'Brújula Travel' })).toBeTruthy()
  const entradas = within(mapa).getAllByRole('button')
  expect(entradas.map((boton) => boton.textContent.split('.')[0])).toEqual([
    'Buscador',
    'Guías',
    'Destinos',
    'Asistente',
    'Fotos',
    'Mi cuenta',
    'Reservas',
    'Paquetes',
    'Incidentes',
    'Agentes',
  ])
  expect(screen.queryByRole('list', { hidden: false })).toBeNull()
  expect(screen.queryByRole('img')).toBeNull()
})

test('cada tarjeta abre su sección y dice a dónde lleva', () => {
  const { mapa, onNavigate } = montar()

  fireEvent.click(within(mapa).getByRole('button', { name: /^Guías/ }))
  fireEvent.click(within(mapa).getByRole('button', { name: /^Mi cuenta/ }))

  expect(onNavigate.mock.calls).toEqual([['guias'], ['cuenta']])
  expect(within(mapa).getByRole('button', { name: /^Guías/ }).textContent).toContain('Lleva a Destinos y Fotos')
  expect(within(mapa).getByRole('button', { name: /^Reservas/ }).textContent).toContain(
    'Lleva a Paquetes, Mi cuenta y Agentes',
  )
  expect(within(mapa).getByRole('button', { name: /^Asistente/ }).textContent).toContain(
    'Lleva a Guías, Fotos y Mi cuenta',
  )
})

test('Paquetes no tiene listado: su tarjeta abre Reservas', () => {
  const { mapa, onNavigate } = montar()
  const paquetes = within(mapa).getByRole('button', { name: /^Paquetes/ })

  fireEvent.click(paquetes)

  expect(paquetes.textContent).toContain('Se abren desde una reserva')
  expect(onNavigate).toHaveBeenCalledWith('reservas')
})

test('Hoteles aparece como rótulo, no como botón', () => {
  const { mapa } = montar()

  expect(within(mapa).getByText('Hoteles')).toBeTruthy()
  expect(within(mapa).queryByRole('button', { name: /Hoteles/ })).toBeNull()
  expect(within(mapa).queryByRole('button', { name: /Proveedores/ })).toBeNull()
})

test('dibuja un camino por cada conexión del mapa y resalta los de la tarjeta con foco', () => {
  const { mapa } = montar()
  const lineas = () => [...mapa.querySelectorAll('.mapa__rutas line:not(.es-interna)')]

  expect(lineas()).toHaveLength(CAMINOS.length)
  expect(mapa.querySelectorAll('.mapa__rutas line.es-activa')).toHaveLength(0)

  fireEvent.focus(within(mapa).getByRole('button', { name: /^Reservas/ }))
  const deReservas = CAMINOS.filter((camino) => camino.includes('reservas')).length
  expect(mapa.querySelectorAll('.mapa__rutas line.es-activa')).toHaveLength(deReservas)

  fireEvent.blur(within(mapa).getByRole('button', { name: /^Reservas/ }))
  expect(mapa.querySelectorAll('.mapa__rutas line.es-activa')).toHaveLength(0)
})

test('los caminos del mapa unen secciones que existen y coinciden con «lleva a»', () => {
  const ids = new Set(SECCIONES.map((seccion) => seccion.id))
  for (const [desde, hasta] of CAMINOS) {
    expect(ids.has(desde) && ids.has(hasta)).toBe(true)
  }
  for (const seccion of SECCIONES) {
    for (const destino of seccion.llevaA) {
      const hayCamino = CAMINOS.some(
        ([a, b]) => (a === seccion.id && b === destino) || (b === seccion.id && a === destino),
      )
      expect(hayCamino, `${seccion.id} → ${destino}`).toBe(true)
    }
  }
})
