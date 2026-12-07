import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { AsistentePage } from './AsistentePage.jsx'

const fuente = {
  guia: 'Guía esencial de Cartagena de Indias',
  destino: 'Cartagena de Indias',
  fragmento: 'A primera hora para evitar el calor.',
}

function preguntarPor(texto) {
  fireEvent.change(screen.getByLabelText('Pregunta'), { target: { value: texto } })
  fireEvent.click(screen.getByRole('button', { name: 'Preguntar' }))
}

test('muestra la carga y después la respuesta con las fuentes plegadas', async () => {
  let resolver
  const preguntar = vi.fn(
    () =>
      new Promise((resolve) => {
        resolver = resolve
      }),
  )
  render(<AsistentePage preguntar={preguntar} />)

  preguntarPor('¿Qué hago en el centro amurallado?')

  expect((await screen.findByRole('status')).textContent).toContain('Consultando al asistente…')
  expect(screen.getByRole('button', { name: 'Consultando…' }).disabled).toBe(true)

  resolver({ respuesta: 'Recorre el centro a primera hora.', fuentes: [fuente], error: '' })

  expect(await screen.findByText('Recorre el centro a primera hora.')).toBeTruthy()
  const fuentes = screen.getByText('Fuentes').closest('details')
  expect(fuentes.open).toBe(false)
  expect(fuentes.textContent).toContain('Cartagena de Indias')
  expect(fuentes.textContent).toContain('A primera hora para evitar el calor.')
  expect(screen.queryByRole('status')).toBeNull()
})

test('la consulta se guarda a nombre de la cuenta, sin campo para escribirla', async () => {
  const preguntar = vi.fn().mockResolvedValue({ respuesta: 'ok', fuentes: [], error: '' })
  const { container } = render(<AsistentePage preguntar={preguntar} usuarioId="usuario-1" />)

  preguntarPor('¿Hola?')

  expect(await screen.findByText('ok')).toBeTruthy()
  expect(preguntar).toHaveBeenCalledWith('¿Hola?', 'usuario-1')
  expect(screen.queryByLabelText('Usuario')).toBeNull()
  expect(screen.getAllByRole('textbox')).toHaveLength(1)
  expect(container.textContent).not.toMatch(/usuario-1/)
})

test('cada fuente abre la guía citada', async () => {
  const onVerFuente = vi.fn()
  const preguntar = vi.fn().mockResolvedValue({ respuesta: 'Camina temprano.', fuentes: [fuente], error: '' })
  render(<AsistentePage preguntar={preguntar} onVerFuente={onVerFuente} />)

  preguntarPor('¿Qué hago en Cartagena?')
  const fuentes = (await screen.findByText('Fuentes')).closest('details')
  fireEvent.click(within(fuentes).getByRole('button', { name: 'Guía esencial de Cartagena de Indias' }))

  expect(onVerFuente).toHaveBeenCalledWith(fuente)
})

test('si el asistente falla, el mensaje queda visible y la pantalla sigue', async () => {
  const preguntar = vi.fn().mockResolvedValue({
    respuesta: '',
    fuentes: [],
    error: 'No se pudo consultar el asistente. Inténtalo de nuevo en un momento.',
  })
  render(<AsistentePage preguntar={preguntar} />)

  preguntarPor('¿Hola?')

  expect((await screen.findByRole('alert')).textContent).toMatch(/No se pudo consultar el asistente/)
  expect(screen.getByRole('heading', { name: 'Asistente' })).toBeTruthy()
  expect(screen.getByLabelText('Pregunta').value).toBe('¿Hola?')
})

test('sin fuentes muestra un estado vacío con una sugerencia', async () => {
  const preguntar = vi.fn().mockResolvedValue({
    respuesta: 'No tengo información sobre ese tema en las guías.',
    fuentes: [],
    error: '',
  })
  render(<AsistentePage preguntar={preguntar} />)

  preguntarPor('¿Cómo cambio un neumático?')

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
  render(<AsistentePage preguntar={vi.fn()} listarHistorial={listarHistorial} usuarioId="usuario-1" />)

  expect(await screen.findByText('la reciente')).toBeTruthy()
  expect(screen.getByText('Respuesta de hoy.')).toBeTruthy()
  expect(screen.getByText('la antigua')).toBeTruthy()
  expect(screen.getByText('29 de noviembre de 2026')).toBeTruthy()
  const textos = screen.getByRole('list').textContent
  expect(textos.indexOf('la reciente')).toBeLessThan(textos.indexOf('la antigua'))
  expect(listarHistorial).toHaveBeenCalledWith('usuario-1')
})

test('después de una respuesta vuelve a pedir el historial', async () => {
  const listarHistorial = vi.fn().mockResolvedValue({ items: [], error: '' })
  const preguntar = vi.fn().mockResolvedValue({ respuesta: 'ok', fuentes: [], error: '' })
  render(<AsistentePage preguntar={preguntar} listarHistorial={listarHistorial} usuarioId="usuario-1" />)
  await screen.findByText('Todavía no hay consultas guardadas.')

  preguntarPor('¿Hola?')

  expect(await screen.findByText('ok')).toBeTruthy()
  expect(listarHistorial).toHaveBeenCalledTimes(2)
})

test('una cuenta sin consultas ve el estado vacío', async () => {
  render(
    <AsistentePage
      preguntar={vi.fn()}
      listarHistorial={vi.fn().mockResolvedValue({ items: [], error: '' })}
      usuarioId="usuario-1"
    />,
  )

  expect(await screen.findByText('Todavía no hay consultas guardadas.')).toBeTruthy()
})

test('si el historial falla, el aviso queda y la pantalla sigue', async () => {
  render(
    <AsistentePage
      preguntar={vi.fn()}
      listarHistorial={vi.fn().mockResolvedValue({ items: [], error: 'No se encontró esa cuenta.' })}
      usuarioId="usuario-1"
    />,
  )

  expect((await screen.findByRole('alert')).textContent).toBe('No se encontró esa cuenta.')
  expect(screen.getByRole('heading', { name: 'Asistente' })).toBeTruthy()
})
