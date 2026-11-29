const METODOS = ['preguntar', 'historial']

export function comoPuertoDeAsistente(adapter) {
  for (const metodo of METODOS) {
    if (typeof adapter?.[metodo] !== 'function') {
      throw new Error(`El puerto del asistente necesita ${metodo}()`)
    }
  }

  return adapter
}
