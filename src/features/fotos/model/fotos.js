// Las fotos llegan dentro de las guías. Una misma foto puede estar en varias guías del destino
// (la misma sección en español y en inglés): se muestra una vez y recuerda todas sus guías.
export function fotosDeGuias(guias) {
  const porId = new Map()
  for (const guia of Array.isArray(guias) ? guias : []) {
    for (const imagen of guia.imagenes ?? []) {
      const clave = imagen.id ?? imagen.url ?? imagen.miniatura
      if (!clave) continue
      if (!porId.has(clave)) {
        porId.set(clave, { ...imagen, id: clave, destino: guia.destino ?? null, guias: [] })
      }
      porId.get(clave).guias.push({ id: guia.id, titulo: guia.titulo })
    }
  }
  return [...porId.values()]
}

// Destinos que tienen al menos una foto, sin repetir y por orden alfabético.
export function destinosConFotos(fotos) {
  const porId = new Map()
  for (const foto of fotos) {
    if (foto.destino?.id && !porId.has(foto.destino.id)) porId.set(foto.destino.id, foto.destino)
  }
  return [...porId.values()].sort((a, b) => String(a.nombre).localeCompare(String(b.nombre), 'es'))
}

// filtro: { destinoId, guiaId, url }. Sin filtro devuelve todas.
export function filtrarFotos(fotos, { destinoId = '', guiaId = '', url = '' } = {}) {
  return fotos.filter((foto) => {
    if (url && foto.url !== url && foto.miniatura !== url) return false
    if (guiaId && !foto.guias.some((guia) => guia.id === guiaId)) return false
    if (destinoId && foto.destino?.id !== destinoId) return false
    return true
  })
}
