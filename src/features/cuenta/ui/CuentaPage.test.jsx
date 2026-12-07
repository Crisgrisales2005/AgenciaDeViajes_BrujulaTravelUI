import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { CuentaPage } from './CuentaPage.jsx'

test('reúne las reservas, los incidentes y las consultas de la cuenta', () => {
  render(
    <CuentaPage reservas={<p>dos reservas</p>} incidentes={<p>un incidente</p>} consultas={<p>tres consultas</p>} />,
  )

  expect(screen.getByRole('heading', { level: 1, name: 'Mi cuenta' })).toBeTruthy()
  expect(within(screen.getByRole('region', { name: 'Mis reservas' })).getByText('dos reservas')).toBeTruthy()
  expect(within(screen.getByRole('region', { name: 'Mis incidentes' })).getByText('un incidente')).toBeTruthy()
  expect(
    within(screen.getByRole('region', { name: 'Mis consultas al asistente' })).getByText('tres consultas'),
  ).toBeTruthy()
})

test('la cuenta de otro cliente se presenta como tal', () => {
  render(<CuentaPage deCliente reservas={<p>sus reservas</p>} />)

  expect(screen.getByRole('heading', { level: 1, name: 'Cuenta del cliente' })).toBeTruthy()
  expect(screen.getByRole('region', { name: 'Reservas' })).toBeTruthy()
  expect(screen.queryByRole('region', { name: 'Incidentes' })).toBeNull()
  expect(screen.queryByText(/Mis /)).toBeNull()
})
