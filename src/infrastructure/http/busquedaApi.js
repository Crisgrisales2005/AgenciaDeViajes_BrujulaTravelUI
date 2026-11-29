import { request } from './client.js'
import { ENDPOINTS } from './endpoints.js'

function cuerpoDeTexto(pedido) {
  const cuerpo = {
    consulta: pedido.consulta,
    modo: pedido.tipo === 'texto-imagen' ? 'imagen' : 'semantico',
  }
  const filtros = pedido.filtros ?? {}
  const etiquetas = filtros.etiquetas ?? []
  if (pedido.tipo === 'texto-texto' && (filtros.idioma || etiquetas.length)) {
    cuerpo.filtros = {}
    if (filtros.idioma) cuerpo.filtros.idioma = filtros.idioma
    if (etiquetas.length) cuerpo.filtros.etiquetas = etiquetas
  }
  return cuerpo
}

export const busquedaApi = {
  buscar(pedido) {
    if (pedido.tipo === 'imagen-imagen') {
      const form = new FormData()
      form.append('archivo', pedido.archivo)
      return request(ENDPOINTS.BUSQUEDA.IMAGEN, { method: 'POST', body: form })
    }
    return request(ENDPOINTS.BUSQUEDA.BASE, {
      method: 'POST',
      body: JSON.stringify(cuerpoDeTexto(pedido)),
    })
  },
}
