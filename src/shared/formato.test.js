import { expect, test } from 'vitest'
import { cantidad, conMayuscula, fechaLegible, idiomaLegible, pesos } from './formato.js'

test('las fechas se escriben con el mes en letras', () => {
  expect(fechaLegible('2027-03-05')).toBe('5 de marzo de 2027')
  expect(fechaLegible('2026-11-29T18:54:15.145000')).toBe('29 de noviembre de 2026')
  expect(fechaLegible('pronto')).toBe('pronto')
  expect(fechaLegible(undefined)).toBe('')
})

test('el dinero va en pesos sin decimales', () => {
  expect(pesos(2400000).replace(/\s/g, ' ')).toBe('$ 2.400.000')
  expect(pesos(undefined).replace(/\s/g, ' ')).toBe('$ 0')
})

test('las cantidades concuerdan en singular y plural', () => {
  expect(cantidad(1, 'reseña', 'reseñas')).toBe('1 reseña')
  expect(cantidad(3, 'reseña', 'reseñas')).toBe('3 reseñas')
  expect(cantidad(0, 'foto', 'fotos')).toBe('0 fotos')
})

test('los códigos se muestran como palabras', () => {
  expect(idiomaLegible('es')).toBe('Español')
  expect(idiomaLegible('en')).toBe('Inglés')
  expect(idiomaLegible('fr')).toBe('fr')
  expect(conMayuscula('transporte_terrestre')).toBe('Transporte terrestre')
})
