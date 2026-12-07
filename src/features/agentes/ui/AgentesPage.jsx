import { useEffect, useState } from 'react'
import { cantidad, pesos } from '../../../shared/formato.js'
import { Cargando, Fallo, Vacio } from '../../../shared/ui/Aviso.jsx'
import './AgentesPage.css'

export function AgentesPage({ listar, onAbrir }) {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activo = true

    async function cargar() {
      const resultado = await listar()
      if (!activo) return
      setItems(resultado.items)
      setError(resultado.error)
      setCargando(false)
    }

    cargar()
    return () => {
      activo = false
    }
  }, [listar, intento])

  function reintentar() {
    setCargando(true)
    setError('')
    setIntento((previo) => previo + 1)
  }

  return (
    <section className="pagina" aria-busy={cargando}>
      <h1>Agentes</h1>
      <p className="pagina__entrada">El equipo que registra las reservas y resuelve los incidentes.</p>
      {cargando ? <Cargando>Cargando agentes…</Cargando> : null}
      {error ? <Fallo onReintentar={reintentar}>{error}</Fallo> : null}
      {!cargando && !error && items.length === 0 ? <Vacio>Todavía no hay agentes registrados.</Vacio> : null}
      <ul className="tarjetas tarjetas--columnas">
        {items.map((agente) => (
          <li key={agente.id} className="tarjeta agente">
            <p className="rotulo">{agente.codigo}</p>
            <h2>{agente.nombre}</h2>
            <dl className="datos">
              <div>
                <dt>Ventas</dt>
                <dd>{cantidad(agente.reservas, 'reserva', 'reservas')}</dd>
              </div>
              <div>
                <dt>Total vendido</dt>
                <dd>{pesos(agente.totalVendido)}</dd>
              </div>
            </dl>
            {onAbrir ? (
              <div className="acciones">
                <button type="button" className="camino" onClick={() => onAbrir(agente.id)}>
                  Incidentes que resolvió
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  )
}
