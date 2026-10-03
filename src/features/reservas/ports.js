const METODOS = ['listar', 'obtener']

export function comoPuertoDeReservas(adapter) {
  for (const metodo of METODOS) {
    if (typeof adapter?.[metodo] !== 'function') {
      throw new Error(`El puerto de reservas necesita ${metodo}()`)
    }
  }

  return adapter
}
