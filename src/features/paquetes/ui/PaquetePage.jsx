import { useEffect, useState } from 'react'
import { cantidad, conMayuscula, fechaLegible, pesos } from '../../../shared/formato.js'
import { Cargando, Fallo, Vacio } from '../../../shared/ui/Aviso.jsx'
import './PaquetePage.css'

const TRANSPORTES = { aereo: 'Aéreo', maritimo: 'Marítimo' }

function transporteLegible(tipo) {
  return TRANSPORTES[tipo] ?? conMayuscula(tipo)
}

function tramo(transporte) {
  return [transporte.lugar_origen, transporte.lugar_destino].filter(Boolean).join(' → ')
}

// App lo monta con key={paqueteId}: cada paquete empieza en "cargando" sin reiniciar estado en el efecto.
// «Volver» está en el marco de la aplicación; aquí solo va lo del paquete.
export function PaquetePage({ paqueteId, obtener, onVerDestino }) {
  const [paquete, setPaquete] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true

    async function cargar() {
      const resultado = await obtener(paqueteId)
      if (!activo) return
      setPaquete(resultado.paquete)
      setError(resultado.error)
      setCargando(false)
    }

    cargar()
    return () => {
      activo = false
    }
  }, [obtener, paqueteId])

  const itinerario = paquete?.itinerario ?? []
  const transportes = paquete?.transportes ?? []
  const hoteles = paquete?.hoteles ?? []
  const destinos = paquete?.destinos ?? []

  return (
    <section className="pagina" aria-busy={cargando}>
      <p className="rotulo">Paquete</p>
      <h1>{paquete?.nombre ?? 'Paquete'}</h1>
      {cargando ? <Cargando>Cargando paquete…</Cargando> : null}
      {error ? <Fallo>{error}</Fallo> : null}
      {paquete ? (
        <>
          {paquete.descripcion ? <p className="pagina__entrada">{paquete.descripcion}</p> : null}

          <div className="tarjeta paquete__resumen">
            <dl className="datos">
              <div>
                <dt>Duración</dt>
                <dd>{cantidad(paquete.duracion, 'día', 'días')}</dd>
              </div>
              <div>
                <dt>Viaje</dt>
                <dd>
                  <time dateTime={paquete.fecha_viaje}>{fechaLegible(paquete.fecha_viaje)}</time>
                </dd>
              </div>
              <div>
                <dt>Precio por persona</dt>
                <dd>{pesos(paquete.precio)}</dd>
              </div>
              <div>
                <dt>Cupos</dt>
                <dd>{paquete.cupos > 0 ? `${paquete.cupos} disponibles` : 'Sin cupos disponibles'}</dd>
              </div>
            </dl>

            {destinos.length > 0 ? (
              <div className="paquete__lista">
                <p className="rotulo">Destinos</p>
                <ul>
                  {destinos.map((destino) => (
                    <li key={destino.destino_id}>
                      {onVerDestino ? (
                        <button type="button" className="camino" onClick={() => onVerDestino(destino.destino_id)}>
                          {destino.nombre}
                        </button>
                      ) : (
                        destino.nombre
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {hoteles.length > 0 ? (
              <div className="paquete__lista">
                <p className="rotulo">Hoteles</p>
                <ul>
                  {hoteles.map((hotel) => (
                    <li key={hotel.hotel_id}>{hotel.nombre}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="pagina__bloque">
            <h2>Itinerario</h2>
            {itinerario.length === 0 ? (
              <Vacio>Este paquete todavía no tiene itinerario.</Vacio>
            ) : (
              <ol className="itinerario">
                {itinerario.map((dia) => (
                  <li key={dia.dia}>
                    <h3>
                      Día {dia.dia}: {dia.titulo}
                    </h3>
                    <ul>
                      {(dia.actividades ?? []).map((actividad, indice) => (
                        <li key={`${actividad.hora}-${indice}`}>
                          <time>{actividad.hora}</time> {actividad.nombre}
                          {actividad.descripcion ? ` — ${actividad.descripcion}` : null}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="pagina__bloque">
            <h2>Transportes</h2>
            {transportes.length === 0 ? (
              <Vacio>Este paquete no incluye transportes.</Vacio>
            ) : (
              <ul className="transportes">
                {transportes.map((transporte, indice) => (
                  <li key={`${transporte.tipo}-${indice}`}>
                    <strong>{transporteLegible(transporte.tipo)}</strong>
                    {tramo(transporte) ? `: ${tramo(transporte)}` : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      ) : null}
    </section>
  )
}
