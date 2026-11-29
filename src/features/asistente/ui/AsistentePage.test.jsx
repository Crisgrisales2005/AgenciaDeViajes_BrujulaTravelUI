import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { AsistentePage } from './AsistentePage.jsx'

test('muestra la carga y después la respuesta con las fuentes plegadas', async () => {
  let resolver
  const preguntar = vi.fn(
    () =>
      new Promise((resolve) => {
        resolver = resolve
      }),
  )
  render(<AsistentePage preguntar={preguntar} />)

  fireEvent.change(screen.getByLabelText('Pregunta'), {
    target: { value: '¿Qué hago en el centro amurallado?' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Enviar' }))

  expect((await screen.findByRole('status')).textContent).toContain('Consultando al asistente…')
  expect(screen.getByRole('button', { name: 'Consultando…' }).disabled).toBe(true)

  resolver({
    respuesta: 'Recorre el centro a primera hora.',
    fuentes: [
      {
        guia: 'Guía esencial de Cartagena de Indias',
        destino: 'Cartagena de Indias',
        fragmento: 'A primera hora para evitar el calor.',
      },
    ],
    error: '',
  })

  expect(await screen.findByText('Recorre el centro a primera hora.')).toBeTruthy()
  const fuentes = screen.getByText('Fuentes').closest('details')
  expect(fuentes.open).toBe(false)
  expect(fuentes.textContent).toContain('Cartagena de Indias')
  expect(fuentes.textContent).toContain('A primera hora para evitar el calor.')
  expect(screen.queryByRole('status')).toBeNull()
})

test('si el backend falla, el mensaje queda visible y la pantalla sigue', async () => {
  const preguntar = vi.fn().mockResolvedValue({
    respuesta: '',
    fuentes: [],
    error: 'No se pudo consultar el asistente. Revisa que el backend esté en marcha.',
  })
  render(<AsistentePage preguntar={preguntar} />)

  fireEvent.change(screen.getByLabelText('Pregunta'), { target: { value: '¿Hola?' } })
  fireEvent.click(screen.getByRole('button', { name: 'Enviar' }))

  expect((await screen.findByRole('alert')).textContent).toMatch(/backend/i)
  expect(screen.getByRole('heading', { name: 'Asistente' })).toBeTruthy()
})

test('sin fuentes muestra un estado vacío con una sugerencia', async () => {
  const preguntar = vi.fn().mockResolvedValue({
    respuesta: 'No tengo información sobre ese tema en las guías.',
    fuentes: [],
    error: '',
  })
  render(<AsistentePage preguntar={preguntar} />)

  fireEvent.change(screen.getByLabelText('Pregunta'), { target: { value: '¿Cómo cambio un neumático?' } })
  fireEvent.click(screen.getByRole('button', { name: 'Enviar' }))

  expect(await screen.findByText(/No tengo información/)).toBeTruthy()
  expect(screen.getByText(/Prueba preguntando por el centro amurallado/)).toBeTruthy()
})

test('al entrar muestra el historial de la más reciente a la más antigua', async () => {
  const listarHistorial = vi.fn().mockResolvedValue({
    items: [
      { consulta: 'la reciente', respuesta: 'Respuesta de hoy.', fecha: '2026-11-29T15:00:00+00:00' },
      { consulta: 'la antigua', respuesta: 'Respuesta de ayer.', fecha: '2026-11-28T15:00:00+00:00' },
    ],
    error: '',
  })
  render(
    <AsistentePage
      preguntar={vi.fn()}
      listarHistorial={listarHistorial}
      usuarioInicial="usuario-1"
    />,
  )

  expect(await screen.findByText('la reciente')).toBeTruthy()
  expect(screen.getByText('Respuesta de hoy.')).toBeTruthy()
  expect(screen.getByText('la antigua')).toBeTruthy()
  const textos = screen.getByRole('list').textContent
  expect(textos.indexOf('la reciente')).toBeLessThan(textos.indexOf('la antigua'))
  expect(listarHistorial).toHaveBeenCalledWith('usuario-1')
})

test('un usuario sin consultas ve el estado vacío', async () => {
  render(
    <AsistentePage
      preguntar={vi.fn()}
      listarHistorial={vi.fn().mockResolvedValue({ items: [], error: '' })}
      usuarioInicial="usuario-1"
    />,
  )

  expect(await screen.findByText('Todavía no hay consultas guardadas.')).toBeTruthy()
})

test('si el usuario no existe, el aviso queda y la pantalla sigue', async () => {
  render(
    <AsistentePage
      preguntar={vi.fn()}
      listarHistorial={vi.fn().mockResolvedValue({ items: [], error: 'No existe ese usuario.' })}
      usuarioInicial="usuario-1"
    />,
  )

  expect((await screen.findByRole('alert')).textContent).toBe('No existe ese usuario.')
  expect(screen.getByRole('heading', { name: 'Asistente' })).toBeTruthy()
})
