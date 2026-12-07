import { useEffect, useState } from 'react'
import { conMayuscula, fechaLegible } from '../../../shared/formato.js'
import { Cargando, Fallo, Vacio } from '../../../shared/ui/Aviso.jsx'
import { Estado } from '../../../shared/ui/Estado.jsx'
import './IncidentesPage.css'

const TIPOS = { documentacion: 'Documentación' }

function tipoLegible(tipo) {
  return TIPOS[tipo] ?? conMayuscula(tipo)
}

// Incidentes de una cuenta, del más reciente al más antiguo.
// renderAgente(agenteId) lo pasa App: incidentes no importa archivos internos de la carpeta de agentes.
export function ListaIncidentes({
  listar,
  usuarioId = '',
  vacio = 'Todavía no hay incidentes reportados.',
  onVerReserva,
  renderAgente,
}) {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activo = true

    async function cargar() {
      const resultado = await listar(usuarioId)
      if (!activo) return
      setItems(resultado.items)
      setError(resultado.error)
      setCargando(false)
    }

    cargar()
    return () => {
      activo = false
    }
  }, [listar, usuarioId, intento])

  function reintentar() {
    setCargando(true)
    setError('')
    setIntento((previo) => previo + 1)
  }

  return (
    <div aria-busy={cargando}>
      {cargando ? <Cargando>Cargando incidentes…</Cargando> : null}
      {error ? <Fallo onReintentar={reintentar}>{error}</Fallo> : null}
      {!cargando && !error && items.length === 0 ? <Vacio>{vacio}</Vacio> : null}
      <ul className="tarjetas">
        {items.map((incidente) => (
          <li key={incidente.id} className="tarjeta incidente">
            <div className="tarjeta__cabeza">
              <h2>{tipoLegible(incidente.tipo)}</h2>
              <Estado valor={incidente.estado} />
            </div>
            <p className="fecha">
              Reportado el <time dateTime={incidente.fecha_reporte}>{fechaLegible(incidente.fecha_reporte)}</time>
              {' · '}Prioridad {incidente.prioridad}
            </p>
            <p>{incidente.descripcion}</p>
            {incidente.solucion ? (
              <div className="incidente__solucion">
                <p className="rotulo">
                  Solución del{' '}
                  <time dateTime={incidente.solucion.fecha}>{fechaLegible(incidente.solucion.fecha)}</time>
                </p>
                <p>{incidente.solucion.descripcion}</p>
              </div>
            ) : (
              <p className="incidente__pendiente">Todavía sin solución.</p>
            )}
            <div className="acciones">
              {onVerReserva && incidente.reserva_id ? (
                <button type="button" className="camino" onClick={() => onVerReserva(incidente.reserva_id)}>
                  Ver la reserva
                </button>
              ) : null}
              {renderAgente && incidente.solucion?.agente_id ? renderAgente(incidente.solucion.agente_id) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

// deCliente: la pantalla muestra los incidentes de otra cuenta, a la que se llegó desde una reserva.
export function IncidentesPage({ listar, usuarioId = '', deCliente = false, onVerReserva, renderAgente }) {
  return (
    <section className="pagina">
      <h1>Incidentes</h1>
      <p className="pagina__entrada">
        {deCliente
          ? 'Lo que este cliente ha reportado sobre sus reservas, de lo más reciente a lo más antiguo.'
          : 'Lo que has reportado sobre tus reservas, de lo más reciente a lo más antiguo.'}
      </p>
      <ListaIncidentes listar={listar} usuarioId={usuarioId} onVerReserva={onVerReserva} renderAgente={renderAgente} />
    </section>
  )
}
