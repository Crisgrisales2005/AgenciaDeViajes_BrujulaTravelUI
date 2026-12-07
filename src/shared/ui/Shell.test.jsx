import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { Shell } from './Shell.jsx'

const secciones = [
  { id: 'destinos', nombre: 'Destinos', zona: 'Descubrir' },
  { id: 'asistente', nombre: 'Asistente', zona: 'Descubrir' },
  { id: 'buscador', nombre: 'Buscador', zona: 'Descubrir' },
  { id: 'reservas', nombre: 'Reservas', zona: 'Viajar' },
]

test('el menú abre las secciones y marca la actual', () => {
  const onNavigate = vi.fn()
  render(
    <Shell seccion="reservas" secciones={secciones} onNavigate={onNavigate}>
      <p>Contenido</p>
    </Shell>,
  )
  const menu = screen.getByRole('navigation', { name: 'Secciones' })

  fireEvent.click(within(menu).getByRole('button', { name: 'Asistente' }))
  fireEvent.click(within(menu).getByRole('button', { name: 'Buscador' }))

  expect(onNavigate).toHaveBeenNthCalledWith(1, 'asistente')
  expect(onNavigate).toHaveBeenNthCalledWith(2, 'buscador')
  expect(within(menu).getByRole('button', { name: 'Reservas' }).getAttribute('aria-current')).toBe('page')
  expect(within(menu).getByRole('button', { name: 'Destinos' }).getAttribute('aria-current')).toBeNull()
  expect(within(menu).getAllByRole('list').map((lista) => lista.getAttribute('aria-label'))).toEqual([
    'Descubrir',
    'Viajar',
  ])
})

test('siempre se puede volver atrás y regresar a Inicio', () => {
  const onNavigate = vi.fn()
  const onVolver = vi.fn()
  render(
    <Shell
      seccion="reservas"
      secciones={secciones}
      rastro={[{ nombre: 'Reservas', seccion: 'reservas' }, { nombre: 'Paquete' }]}
      onNavigate={onNavigate}
      onVolver={onVolver}
    >
      <p>Contenido</p>
    </Shell>,
  )
  const rastro = screen.getByRole('navigation', { name: 'Dónde estás' })

  fireEvent.click(within(rastro).getByRole('button', { name: /Volver/ }))
  fireEvent.click(within(rastro).getByRole('button', { name: 'Inicio' }))
  fireEvent.click(within(rastro).getByRole('button', { name: 'Reservas' }))
  fireEvent.click(screen.getByRole('button', { name: /Brújula Travel, ir a Inicio/ }))

  expect(onVolver).toHaveBeenCalledTimes(1)
  expect(onNavigate.mock.calls).toEqual([['inicio'], ['reservas'], ['inicio']])
  expect(within(rastro).getByText('Paquete').getAttribute('aria-current')).toBe('location')
  expect(within(rastro).queryByRole('button', { name: 'Paquete' })).toBeNull()
})

test('al final ofrece los caminos que salen de la sección', () => {
  const onNavigate = vi.fn()
  render(
    <Shell
      seccion="reservas"
      secciones={secciones}
      siguientes={[{ id: 'cuenta', nombre: 'Mi cuenta' }, { id: 'agentes', nombre: 'Agentes' }]}
      onNavigate={onNavigate}
    >
      <p>Contenido</p>
    </Shell>,
  )
  const caminos = screen.getByRole('navigation', { name: 'Caminos desde esta sección' })

  fireEvent.click(within(caminos).getByRole('button', { name: /Agentes/ }))

  expect(onNavigate).toHaveBeenCalledWith('agentes')
  expect(within(caminos).getAllByRole('button')).toHaveLength(2)
})

test('el botón Secciones despliega el menú en pantallas pequeñas', () => {
  render(
    <Shell seccion="destinos" secciones={secciones} onNavigate={vi.fn()}>
      <p>Contenido</p>
    </Shell>,
  )
  const boton = screen.getByRole('button', { name: 'Secciones' })
  const menu = screen.getByRole('navigation', { name: 'Secciones' })

  expect(boton.getAttribute('aria-expanded')).toBe('false')
  fireEvent.click(boton)
  expect(boton.getAttribute('aria-expanded')).toBe('true')
  expect(menu.className).toContain('es-abierta')

  fireEvent.click(within(menu).getByRole('button', { name: 'Reservas' }))
  expect(boton.getAttribute('aria-expanded')).toBe('false')
})

test('Inicio no lleva cabecera ni rastro: solo su contenido', () => {
  render(
    <Shell seccion="inicio" secciones={secciones} onNavigate={vi.fn()}>
      <p>El mapa</p>
    </Shell>,
  )

  expect(screen.getByText('El mapa')).toBeTruthy()
  expect(screen.queryByRole('navigation')).toBeNull()
  expect(screen.queryByRole('banner')).toBeNull()
})
