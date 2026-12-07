export function comoPuertoDeResenas(adapter) {
  if (typeof adapter?.listarPorDestino !== 'function') {
    throw new Error('El puerto de reseñas necesita listarPorDestino()')
  }

  return adapter
}
