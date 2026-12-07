import { useState } from 'react'
import { Cargando, Fallo } from '../../../shared/ui/Aviso.jsx'
import { Consultas } from './Consultas.jsx'
import './AsistentePage.css'

// usuarioId: la cuenta a la que se guardan las consultas. No se muestra ni se edita en pantalla.
// onVerFuente(fuente): abre la guía citada. El asistente la entrega por título y destino.
export function AsistentePage({ preguntar, listarHistorial, usuarioId = '', onVerFuente }) {
  const [pregunta, setPregunta] = useState('')
  const [turnos, setTurnos] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [respondidas, setRespondidas] = useState(0)

  async function onEnviar(event) {
    event.preventDefault()
    setCargando(true)
    setError('')
    const resultado = await preguntar(pregunta, usuarioId.trim())
    setCargando(false)
    if (resultado.error) {
      setError(resultado.error)
      return
    }
    setTurnos((previos) => [
      ...previos,
      {
        pregunta: pregunta.trim(),
        respuesta: resultado.respuesta,
        fuentes: resultado.fuentes,
      },
    ])
    setPregunta('')
    setRespondidas((previas) => previas + 1)
  }

  return (
    <section className="pagina" aria-busy={cargando}>
      <h1>Asistente</h1>
      <p className="pagina__entrada">Pregunta lo que quieras sobre los destinos. Responde solo con lo que dicen las guías.</p>
      <form className="tarjeta formulario" onSubmit={onEnviar}>
        <label className="campo">
          Pregunta
          <textarea
            value={pregunta}
            rows={3}
            placeholder="¿Qué puedo hacer en el centro amurallado de Cartagena?"
            onChange={(event) => setPregunta(event.target.value)}
          />
        </label>
        <div>
          <button type="submit" className="boton boton--primario" disabled={cargando}>
            {cargando ? 'Consultando…' : 'Preguntar'}
          </button>
        </div>
      </form>
      {cargando ? <Cargando>Consultando al asistente…</Cargando> : null}
      {error ? <Fallo>{error}</Fallo> : null}

      {turnos.map((turno, indice) => (
        <article className="turno" key={`${turno.pregunta}-${indice}`}>
          <p className="turno__pregunta">{turno.pregunta}</p>
          <div className="tarjeta turno__respuesta">
            <p>{turno.respuesta}</p>
            {turno.fuentes.length === 0 ? (
              <p className="turno__sin-fuentes">
                No hay guías que citar. Prueba preguntando por el centro amurallado de Cartagena.
              </p>
            ) : (
              <details>
                <summary>Fuentes</summary>
                <ul className="turno__fuentes">
                  {turno.fuentes.map((fuente, fuenteIndice) => (
                    <li key={`${fuente.guia}-${fuenteIndice}`}>
                      {onVerFuente && fuente.guia ? (
                        <button type="button" className="camino" onClick={() => onVerFuente(fuente)}>
                          {fuente.guia}
                        </button>
                      ) : (
                        <p className="turno__guia">{fuente.guia}</p>
                      )}
                      {fuente.destino ? <p className="lugar">{fuente.destino}</p> : null}
                      <p>{fuente.fragmento}</p>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        </article>
      ))}

      {listarHistorial && usuarioId ? (
        <div className="pagina__bloque">
          <h2>Últimas consultas</h2>
          <Consultas listar={listarHistorial} usuarioId={usuarioId} vez={respondidas} />
        </div>
      ) : null}
    </section>
  )
}
