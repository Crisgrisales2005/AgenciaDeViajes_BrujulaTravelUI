import { expect, test } from 'vitest'
import { destinosConFotos, filtrarFotos, fotosDeGuias } from './fotos.js'

const palma = { id: 'f1', url: 'https://cdn.ejemplo.com/palma.jpg', miniatura: 'https://cdn.ejemplo.com/palma-mini.jpg', pie: 'Palma de cera' }
const muralla = { id: 'f2', url: 'https://cdn.ejemplo.com/muralla.jpg', miniatura: 'https://cdn.ejemplo.com/muralla-mini.jpg', pie: 'Murallas' }
const guias = [
  { id: 'g-es', titulo: 'Salento: Ver', destino: { id: 'd1', nombre: 'Salento' }, imagenes: [palma] },
  { id: 'g-en', titulo: 'Salento: See', destino: { id: 'd1', nombre: 'Salento' }, imagenes: [palma] },
  { id: 'g-c', titulo: 'Cartagena: Ver', destino: { id: 'd2', nombre: 'Cartagena de Indias' }, imagenes: [muralla] },
  { id: 'g-sin', titulo: 'Sin fotos', destino: { id: 'd3', nombre: 'Cali' }, imagenes: [] },
]

test('una foto que está en dos guías sale una vez y recuerda las dos', () => {
  const fotos = fotosDeGuias(guias)

  expect(fotos.map((foto) => foto.id)).toEqual(['f1', 'f2'])
  expect(fotos[0].guias).toEqual([{ id: 'g-es', titulo: 'Salento: Ver' }, { id: 'g-en', titulo: 'Salento: See' }])
  expect(fotos[0].destino).toEqual({ id: 'd1', nombre: 'Salento' })
  expect(fotosDeGuias(undefined)).toEqual([])
})

test('los destinos del filtro son solo los que tienen fotos, por orden alfabético', () => {
  expect(destinosConFotos(fotosDeGuias(guias)).map((destino) => destino.nombre)).toEqual(['Cartagena de Indias', 'Salento'])
})

test('filtra por destino, por guía o por la dirección de la foto', () => {
  const fotos = fotosDeGuias(guias)

  expect(filtrarFotos(fotos)).toHaveLength(2)
  expect(filtrarFotos(fotos, { destinoId: 'd2' }).map((foto) => foto.id)).toEqual(['f2'])
  expect(filtrarFotos(fotos, { guiaId: 'g-en' }).map((foto) => foto.id)).toEqual(['f1'])
  expect(filtrarFotos(fotos, { url: muralla.url }).map((foto) => foto.id)).toEqual(['f2'])
  expect(filtrarFotos(fotos, { url: palma.miniatura }).map((foto) => foto.id)).toEqual(['f1'])
  expect(filtrarFotos(fotos, { url: 'https://otra.jpg' })).toEqual([])
})
