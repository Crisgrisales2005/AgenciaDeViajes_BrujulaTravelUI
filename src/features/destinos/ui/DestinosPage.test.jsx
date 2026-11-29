import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { DestinosPage } from './DestinosPage.jsx'

test('al elegir un destino muestra la foto y su descripción', async () => {
  const listar = vi.fn().mockResolvedValue({
    items: [{ id: 'destino-1', nombre: 'Cartagena de Indias', ciudad: 'Caribe' }],
    error: '',
  })
  const listarGuias = vi.fn().mockResolvedValue({
    items: [
      {
        id: 'guia-1',
        titulo: 'Guía esencial de Cartagena de Indias',
        destino: { id: 'destino-1', nombre: 'Cartagena de Indias' },
        imagenes: [
          {
            id: 'foto-1',
            miniatura: 'https://cdn.ejemplo.com/mini.jpg',
            url: 'https://cdn.ejemplo.com/murallas.jpg',
            pie: 'Murallas de Cartagena al atardecer',
          },
        ],
      },
    ],
    error: '',
  })
  render(<DestinosPage listar={listar} listarGuias={listarGuias} />)

  const foto = await screen.findByRole('img', { name: 'Murallas de Cartagena al atardecer' })
  expect(screen.queryByRole('button', { name: 'Cargar destinos' })).toBeNull()
  expect(foto.getAttribute('src')).toBe('https://cdn.ejemplo.com/murallas.jpg')
  expect(screen.getByText('Murallas de Cartagena al atardecer')).toBeTruthy()
})
