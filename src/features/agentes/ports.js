const METODOS = ['ventas', 'soluciones']

export function comoPuertoDeAgentes(adapter) {
  for (const metodo of METODOS) {
    if (typeof adapter?.[metodo] !== 'function') {
      throw new Error(`El puerto de agentes necesita ${metodo}()`)
    }
  }

  return adapter
}
