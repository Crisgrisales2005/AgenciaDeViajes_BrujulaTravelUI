import { comoPuertoDeAgentes } from '../ports.js'

// Durante este tiempo se reutiliza la lista: varias tarjetas de una pantalla piden el nombre de su agente.
const VIGENCIA_MS = 30_000

function comoAgente(fila) {
  return {
    id: fila.agente_id,
    codigo: fila.codigo,
    nombre: fila.nombre,
    reservas: fila.numero_reservas ?? 0,
    totalVendido: fila.total_vendido ?? 0,
  }
}

export function crearAgenteService(adapter, ahora = () => Date.now()) {
  const port = comoPuertoDeAgentes(adapter)
  let reciente = null

  async function pedirLista() {
    try {
      const data = await port.ventas()
      return { items: (Array.isArray(data) ? data : []).map(comoAgente), error: '' }
    } catch {
      return { items: [], error: 'No se pudieron cargar los agentes. Inténtalo de nuevo en un momento.' }
    }
  }

  return {
    // Los agentes salen del reporte de ventas: es la única ruta que los lista.
    listar() {
      if (reciente && ahora() - reciente.cuando < VIGENCIA_MS) return reciente.promesa
      const promesa = pedirLista()
      reciente = { cuando: ahora(), promesa }
      // Un fallo no se guarda: la siguiente llamada vuelve a intentarlo.
      promesa.then((resultado) => {
        if (resultado.error && reciente?.promesa === promesa) reciente = null
      })
      return promesa
    },

    // Incidentes que resolvió el agente, del más reciente al más antiguo.
    async soluciones(agenteId) {
      try {
        const data = await port.soluciones(agenteId)
        return { items: Array.isArray(data) ? data : [], error: '' }
      } catch (error) {
        const mensaje = String(error?.message ?? '')
        if (mensaje.includes('404') || mensaje.includes('422')) {
          return { items: [], error: 'Ese agente ya no existe.' }
        }
        return { items: [], error: 'No se pudieron cargar las soluciones. Inténtalo de nuevo en un momento.' }
      }
    },
  }
}
