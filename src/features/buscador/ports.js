const METODOS = ['buscar']

export function comoPuertoDeBusqueda(adapter) {
  for (const metodo of METODOS) {
    if (typeof adapter?.[metodo] !== 'function') {
      throw new Error(`El puerto de búsqueda necesita ${metodo}()`)
    }
  }

  return adapter
}
