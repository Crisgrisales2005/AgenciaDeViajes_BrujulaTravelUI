// El mapa de la aplicación: qué secciones hay y qué caminos existen entre ellas.
// Inicio lo dibuja, el menú lo lista y cada pantalla ofrece al final los caminos que salen de ella.
//
// llevaA: secciones a las que se puede seguir desde esta.
// abre:   sección que se abre al entrar. Paquetes no tiene listado propio: se llega desde una reserva.

export const SECCIONES = [
  { id: 'buscador', nombre: 'Buscador', zona: 'Descubrir', llevaA: ['guias', 'fotos'] },
  { id: 'guias', nombre: 'Guías', zona: 'Descubrir', llevaA: ['destinos', 'fotos'] },
  { id: 'destinos', nombre: 'Destinos', zona: 'Descubrir', llevaA: ['guias', 'fotos'] },
  { id: 'asistente', nombre: 'Asistente', zona: 'Descubrir', llevaA: ['guias', 'fotos', 'cuenta'] },
  { id: 'fotos', nombre: 'Fotos', zona: 'Descubrir', llevaA: ['guias', 'destinos'] },
  { id: 'cuenta', nombre: 'Mi cuenta', zona: 'Viajar', llevaA: ['reservas', 'incidentes', 'asistente'] },
  { id: 'reservas', nombre: 'Reservas', zona: 'Viajar', llevaA: ['paquetes', 'cuenta', 'agentes'] },
  {
    id: 'paquetes',
    nombre: 'Paquetes',
    zona: 'Viajar',
    llevaA: ['destinos'],
    abre: 'reservas',
    nota: 'Se abren desde una reserva',
  },
  { id: 'incidentes', nombre: 'Incidentes', zona: 'Viajar', llevaA: ['reservas', 'agentes'] },
  { id: 'agentes', nombre: 'Agentes', zona: 'Viajar', llevaA: ['incidentes', 'reservas'] },
]

// Caminos del mapa de Inicio. Cada par se recorre en los dos sentidos.
export const CAMINOS = [
  ['buscador', 'guias'],
  ['buscador', 'fotos'],
  ['asistente', 'guias'],
  ['asistente', 'fotos'],
  ['guias', 'destinos'],
  ['guias', 'fotos'],
  ['fotos', 'destinos'],
  ['paquetes', 'destinos'],
  ['reservas', 'paquetes'],
  ['reservas', 'cuenta'],
  ['reservas', 'agentes'],
  ['cuenta', 'incidentes'],
  ['cuenta', 'asistente'],
  ['incidentes', 'agentes'],
  ['incidentes', 'reservas'],
]

// El menú de la cabecera lista solo las secciones con pantalla propia, en orden de uso.
const ORDEN_DEL_MENU = [
  'destinos',
  'guias',
  'fotos',
  'buscador',
  'asistente',
  'reservas',
  'cuenta',
  'incidentes',
  'agentes',
]

// Pantallas de detalle: de qué sección cuelgan y cómo se llaman en el rastro.
const DETALLES = {
  guia: { padre: 'guias', nombre: 'Guía', llevaA: ['destinos', 'fotos'] },
  paquete: { padre: 'reservas', nombre: 'Paquete', llevaA: ['destinos', 'reservas'] },
  agente: { padre: 'agentes', nombre: 'Agente', llevaA: ['incidentes', 'reservas'] },
}

const porId = new Map(SECCIONES.map((seccion) => [seccion.id, seccion]))

export function seccionDe(id) {
  return porId.get(id)
}

export function nombreDe(id) {
  return porId.get(id)?.nombre ?? ''
}

export const MENU = ORDEN_DEL_MENU.map((id) => porId.get(id))

// Las secciones que se pueden abrir sin más datos (un enlace directo o el botón Atrás tras recargar).
export function esSeccionAbrible(id) {
  return id === 'inicio' || ORDEN_DEL_MENU.includes(id)
}

// Sección que queda marcada en el menú para una ruta.
export function seccionActiva(ruta) {
  return DETALLES[ruta.seccion]?.padre ?? ruta.seccion
}

// Rastro de la ruta: Inicio lo añade el marco. El último paso no es enlace.
export function rastroDe(ruta, nombrePropio) {
  const detalle = DETALLES[ruta.seccion]
  if (detalle) {
    return [{ nombre: nombreDe(detalle.padre), seccion: detalle.padre }, { nombre: nombrePropio || detalle.nombre }]
  }
  return [{ nombre: nombrePropio || nombreDe(ruta.seccion) }]
}

// Caminos que salen de la ruta, como secciones con pantalla propia.
export function siguientesDe(ruta) {
  const ids = DETALLES[ruta.seccion]?.llevaA ?? porId.get(ruta.seccion)?.llevaA ?? []
  return ids
    .map((id) => porId.get(id))
    .filter((seccion) => seccion && !seccion.abre)
    .map((seccion) => ({ id: seccion.id, nombre: seccion.nombre }))
}
