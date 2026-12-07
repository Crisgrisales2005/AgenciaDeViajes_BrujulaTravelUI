export function comoPuertoDeIncidentes(adapter) {
  if (typeof adapter?.listarPorUsuario !== 'function') {
    throw new Error('El puerto de incidentes necesita listarPorUsuario()')
  }

  return adapter
}
