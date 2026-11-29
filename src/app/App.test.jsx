import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from './App.jsx'

test('las opciones del menú abren el asistente y el buscador', () => {
  render(<App />)

  fireEvent.click(screen.getByRole('button', { name: 'Asistente' }))
  expect(screen.getByRole('heading', { name: 'Asistente' })).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Buscador' }))
  expect(screen.getByRole('heading', { name: 'Buscador' })).toBeTruthy()
  expect(screen.getByLabelText('Tipo de búsqueda')).toBeTruthy()
  expect(screen.getByLabelText('Idioma')).toBeTruthy()
  expect(screen.getByLabelText('Etiquetas')).toBeTruthy()
})
