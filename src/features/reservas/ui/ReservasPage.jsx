import { useEffect, useState } from 'react'
import { cantidad, conMayuscula, fechaLegible, pesos } from '../../../shared/formato.js'
import { Cargando, Fallo, Vacio } from '../../../shared/ui/Aviso.jsx'
import { Estado } from '../../../shared/ui/Estado.jsx'
import './ReservasPage.css'

const METODOS = { pse: 'PSE' }

function metodoLegible(metodo) {
  return METODOS[metodo] ?? conMayuscula(metodo)
}

// renderAgente(agenteId) lo pasa App: reservas no importa archivos internos de la carpeta de agentes.
function TarjetaReserva({ reserva, onVerPaquete, onVerCuenta, renderAgente }) {
  const pagos = reserva.pagos ?? []
  return (
    <li className="tarjeta reserva">
      <div className="tarjeta__cabeza">
        <h2>{reserva.paquete_nombre}</h2>
        <Estado valor={reserva.estado} />
      </div>
      <dl className="datos">
        <div>
          <dt>Viaje</dt>
          <dd>
            <time dateTime={reserva.fecha_viaje}>{fechaLegible(reserva.fecha_viaje)}</time>
          </dd>
        </div>
        <div>
          <dt>Pasajeros</dt>
          <dd>{reserva.pasajeros?.length ?? 0}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{pesos(reserva.total)}</dd>
        </div>
        {typeof reserva.saldo_pendiente === 'number' ? (
          <div>
            <dt>Saldo</dt>
            <dd>{pesos(reserva.saldo_pendiente)}</dd>
          </div>
        ) : null}
      </dl>
      {pagos.length > 0 ? (
        <details className="reserva__pagos">
          <summary>{cantidad(pagos.length, 'pago registrado', 'pagos registrados')}</summary>
          <ul>
            {pagos.map((pago, indice) => (
              <li key={`${pago.fecha}-${indice}`}>
                <time dateTime={pago.fecha}>{fechaLegible(pago.fecha)}</time> · {metodoLegible(pago.metodo)} ·{' '}
                {pesos(pago.monto)}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      <div className="acciones">
        {onVerPaquete ? (
          <button type="button" className="boton boton--secundario" onClick={() => onVerPaquete(reserva.paquete_id)}>
            Ver paquete
          </button>
        ) : null}
        {onVerCuenta ? (
          <button type="button" className="camino" onClick={() => onVerCuenta(reserva.usuario_id)}>
            Cuenta del cliente
          </button>
        ) : null}
        {renderAgente && reserva.agente_id ? renderAgente(reserva.agente_id) : null}
      </div>
    </li>
  )
}

// Lista de reservas. Con usuarioId pide las de esa cuenta: listar(usuarioId); sin él, todas: listar().
export function ListaReservas({
  listar,
  usuarioId = '',
  vacio = 'Todavía no hay reservas registradas.',
  onVerPaquete,
  onVerCuenta,
  renderAgente,
}) {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activo = true

    async function cargar() {
      const resultado = usuarioId ? await listar(usuarioId) : await listar()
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
      {cargando ? <Cargando>Cargando reservas…</Cargando> : null}
      {error ? <Fallo onReintentar={reintentar}>{error}</Fallo> : null}
      {!cargando && !error && items.length === 0 ? <Vacio>{vacio}</Vacio> : null}
      <ul className="tarjetas">
        {items.map((reserva) => (
          <TarjetaReserva
            key={reserva.id}
            reserva={reserva}
            onVerPaquete={onVerPaquete}
            onVerCuenta={onVerCuenta}
            renderAgente={renderAgente}
          />
        ))}
      </ul>
    </div>
  )
}

// Una sola reserva: se llega desde un incidente o desde las soluciones de un agente.
function UnaReserva({ reservaId, obtener, onVerPaquete, onVerCuenta, renderAgente }) {
  const [reserva, setReserva] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true

    async function cargar() {
      const resultado = await obtener(reservaId)
      if (!activo) return
      setReserva(resultado.reserva)
      setError(resultado.error)
      setCargando(false)
    }

    cargar()
    return () => {
      activo = false
    }
  }, [obtener, reservaId])

  return (
    <div aria-busy={cargando}>
      {cargando ? <Cargando>Cargando la reserva…</Cargando> : null}
      {error ? <Fallo>{error}</Fallo> : null}
      {reserva ? (
        <ul className="tarjetas">
          <TarjetaReserva
            reserva={reserva}
            onVerPaquete={onVerPaquete}
            onVerCuenta={onVerCuenta}
            renderAgente={renderAgente}
          />
        </ul>
      ) : null}
    </div>
  )
}

// reservaId: si llega, la pantalla muestra solo esa reserva y ofrece ver todas.
export function ReservasPage({
  listar,
  obtener,
  reservaId = '',
  onVerPaquete,
  onVerCuenta,
  onVerTodas,
  renderAgente,
}) {
  const unaSola = Boolean(reservaId && obtener)
  return (
    <section className="pagina">
      <h1>{unaSola ? 'Reserva' : 'Reservas'}</h1>
      <p className="pagina__entrada">
        {unaSola
          ? 'La reserva a la que pertenece el incidente.'
          : 'Las reservas de la agencia, de la más reciente a la más antigua.'}
      </p>
      {unaSola ? (
        <>
          {onVerTodas ? (
            <p className="filtro">
              <button type="button" className="boton boton--suave" onClick={onVerTodas}>
                Ver todas las reservas
              </button>
            </p>
          ) : null}
          <UnaReserva
            key={reservaId}
            reservaId={reservaId}
            obtener={obtener}
            onVerPaquete={onVerPaquete}
            onVerCuenta={onVerCuenta}
            renderAgente={renderAgente}
          />
        </>
      ) : (
        <ListaReservas
          listar={listar}
          onVerPaquete={onVerPaquete}
          onVerCuenta={onVerCuenta}
          renderAgente={renderAgente}
        />
      )}
    </section>
  )
}
