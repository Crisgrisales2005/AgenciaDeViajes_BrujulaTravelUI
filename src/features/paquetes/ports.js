export function comoPuertoDePaquetes(adapter) {
  if (typeof adapter?.obtener !== 'function') {
    throw new Error('El puerto de paquetes necesita obtener()')
  }

  return adapter
}
