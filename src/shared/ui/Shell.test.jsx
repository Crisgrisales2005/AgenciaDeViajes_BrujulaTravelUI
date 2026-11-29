import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { Shell } from './Shell.jsx'

test('el menú tiene asistente y buscador', () => {
  const onNavigate = vi.fn()
  render(
    <Shell seccion="inicio" onNavigate={onNavigate}>
      <p>Inicio</p>
    </Shell>,
  )

  fireEvent.click(screen.getByRole('button', { name: 'Asistente' }))
  fireEvent.click(screen.getByRole('button', { name: 'Buscador' }))

  expect(onNavigate).toHaveBeenNthCalledWith(1, 'asistente')
  expect(onNavigate).toHaveBeenNthCalledWith(2, 'buscador')
})
