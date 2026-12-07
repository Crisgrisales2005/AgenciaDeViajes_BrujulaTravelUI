import { useEffect, useState } from 'react'
import { cantidad, conMayuscula, fechaLegible, pesos } from '../../../shared/formato.js'
import { Cargando, Fallo, Vacio } from '../../../shared/ui/Aviso.jsx'
import './AgentesPage.css'

const TIPOS = { documentacion: 'Documentación' }

function tipoLegible(tipo) {
  return TIPOS[tipo] ?? conMayuscula(tipo)
}

// Un agente y los incidentes que resolvió. El nombre sale de la lista de agentes: la ruta de
// soluciones no lo trae. App la monta con key={agenteId}.
export function AgentePage({ agenteId, listar, listarSoluciones, onVerReserva }) {
  const [agente, setAgente] = useState(null)
  const [soluciones, setSoluciones] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true

    async function cargar() {
      const [agentes, resueltos] = await Promise.all([listar(), listarSoluciones(agenteId)])
      if (!activo) return
      setAgente(agentes.items.find((item) => item.id === agenteId) ?? null)
      setSoluciones(resueltos.items)
      setError(resueltos.error || agentes.error)
      setCargando(false)
    }

    cargar()
    return () => {
      activo = false
    }
  }, [listar, listarSoluciones, agenteId])

  return (
    <section className="pagina" aria-busy={cargando}>
      <p className="rotulo">{agente?.codigo ?? 'Agente'}</p>
      <h1>{agente?.nombre ?? 'Agente'}</h1>
      {agente ? (
        <p className="pagina__entrada">
          {cantidad(agente.reservas, 'reserva vendida', 'reservas vendidas')} · {pesos(agente.totalVendido)} en total
        </p>
      ) : null}
      {cargando ? <Cargando>Cargando al agente…</Cargando> : null}
      {error ? <Fallo>{error}</Fallo> : null}
      <div className="pagina__bloque">
        <h2>Incidentes que resolvió</h2>
        {!cargando && !error && soluciones.length === 0 ? (
          <Vacio>Este agente todavía no ha resuelto incidentes.</Vacio>
        ) : null}
        <ul className="tarjetas">
          {soluciones.map((solucion) => (
            <li key={solucion.incidente_id} className="tarjeta solucion">
              <h2>{tipoLegible(solucion.tipo)}</h2>
              <p className="fecha">
                Reportado el <time dateTime={solucion.fecha_reporte}>{fechaLegible(solucion.fecha_reporte)}</time>
                {' · '}Resuelto el{' '}
                <time dateTime={solucion.fecha_solucion}>{fechaLegible(solucion.fecha_solucion)}</time>
                {' · '}Prioridad {solucion.prioridad}
              </p>
              <p>{solucion.solucion}</p>
              {onVerReserva && solucion.reserva_id ? (
                <div className="acciones">
                  <button type="button" className="camino" onClick={() => onVerReserva(solucion.reserva_id)}>
                    Ver la reserva
                  </button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
