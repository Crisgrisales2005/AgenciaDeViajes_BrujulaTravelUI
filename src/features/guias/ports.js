const METODOS = ['listar', 'listarPagina', 'obtener']

export function comoPuertoDeGuias(adapter) {
  for (const metodo of METODOS) {
    if (typeof adapter?.[metodo] !== 'function') {
      throw new Error(`El puerto de guías necesita ${metodo}()`)
    }
  }

  return adapter
}
