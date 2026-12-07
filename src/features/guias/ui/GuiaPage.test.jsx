import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { GuiaPage } from './GuiaPage.jsx'

const guia = {
  id: 'g1',
  titulo: 'Valle de Cocora: Ver',
  idioma: 'es',
  fecha: '2022-08-23',
  contenido: 'El valle es el hogar de la palma de cera.\nClima:\nLlueve casi todas las tardes.',
  etiquetas: ['atracciones', 'cafe'],
  destino: { id: 'd1', nombre: 'Salento' },
  imagenes: [
    { id: 'f1', miniatura: 'https://cdn.ejemplo.com/mini.jpg', url: 'https://cdn.ejemplo.com/a.jpg', pie: 'Palma de cera', autor: 'Bernard Gagnon', licencia: 'CC BY-SA 4.0' },
  ],
  fuente: { nombre: 'Wikivoyage (es)', url: 'https://es.wikivoyage.org/wiki/Valle_de_Cocora', licencia: 'CC BY-SA 4.0', autor: 'Colaboradores de Wikivoyage' },
}

test('muestra el texto, el idioma, la fecha, las etiquetas, las fotos con crédito y la fuente', async () => {
  const obtener = vi.fn().mockResolvedValue({ guia, error: '' })
  render(<GuiaPage guiaId="g1" obtener={obtener} />)

  expect(screen.getByRole('status').textContent).toBe('Cargando la guía…')
  expect(await screen.findByRole('heading', { level: 1, name: 'Valle de Cocora: Ver' })).toBeTruthy()
  expect(obtener).toHaveBeenCalledWith('g1')
  expect(screen.getByText('Español')).toBeTruthy()
  expect(screen.getByText('23 de agosto de 2022')).toBeTruthy()
  expect(screen.getByRole('list', { name: 'Etiquetas' }).textContent).toBe('atraccionescafe')
  expect(screen.getByText('El valle es el hogar de la palma de cera.')).toBeTruthy()
  expect(screen.getByRole('heading', { level: 2, name: 'Clima' })).toBeTruthy()
  expect(screen.getByRole('img', { name: 'Palma de cera' }).getAttribute('src')).toBe('https://cdn.ejemplo.com/mini.jpg')
  expect(screen.getByText('Foto: Bernard Gagnon · CC BY-SA 4.0')).toBeTruthy()
  const fuente = screen.getByRole('link', { name: 'Wikivoyage (es)' })
  expect(fuente.getAttribute('href')).toBe('https://es.wikivoyage.org/wiki/Valle_de_Cocora')
  expect(fuente.closest('p').textContent).toContain('CC BY-SA 4.0')
})

test('desde la guía se llega a su destino y a sus fotos', async () => {
  const onVerDestino = vi.fn()
  const onVerFotos = vi.fn()
  const { container } = render(
    <GuiaPage guiaId="g1" obtener={vi.fn().mockResolvedValue({ guia, error: '' })} onVerDestino={onVerDestino} onVerFotos={onVerFotos} />,
  )

  fireEvent.click(await screen.findByRole('button', { name: 'Salento' }))
  fireEvent.click(screen.getByRole('button', { name: 'Ver estas fotos en Fotos' }))

  expect(onVerDestino).toHaveBeenCalledWith('d1')
  expect(onVerFotos).toHaveBeenCalledWith(expect.objectContaining({ id: 'g1' }))
  expect(container.textContent).not.toMatch(/\bg1\b|\bd1\b|\bf1\b/)
})

test('la guía que cita el asistente se abre por título y destino', async () => {
  const obtener = vi.fn()
  const obtenerPorTitulo = vi.fn().mockResolvedValue({ guia, error: '' })
  render(<GuiaPage titulo="Valle de Cocora: Ver" destinoNombre="Salento" obtener={obtener} obtenerPorTitulo={obtenerPorTitulo} />)

  expect(await screen.findByText('Español')).toBeTruthy()
  expect(obtenerPorTitulo).toHaveBeenCalledWith('Valle de Cocora: Ver', 'Salento')
  expect(obtener).not.toHaveBeenCalled()
})

test('una guía que no existe avisa y no muestra contenido', async () => {
  render(<GuiaPage guiaId="x" obtener={vi.fn().mockResolvedValue({ guia: null, error: 'Esa guía ya no existe.' })} />)

  expect((await screen.findByRole('alert')).textContent).toBe('Esa guía ya no existe.')
  expect(screen.queryByRole('status')).toBeNull()
  expect(screen.queryByRole('link')).toBeNull()
})
