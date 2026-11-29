import { useEffect, useState } from 'react'

export function AsistentePage({ preguntar, listarHistorial, usuarioInicial = '' }) {
  const [usuarioId, setUsuarioId] = useState(usuarioInicial)
  const [usuarioActivo, setUsuarioActivo] = useState(usuarioInicial.trim())
  const [pregunta, setPregunta] = useState('')
  const [turnos, setTurnos] = useState([])
  const [historial, setHistorial] = useState([])
  const [error, setError] = useState('')
  const [errorHistorial, setErrorHistorial] = useState('')
  const [cargando, setCargando] = useState(false)

  useEffect(() => {
    if (!listarHistorial || !usuarioActivo) {
      setHistorial([])
      setErrorHistorial('')
      return undefined
    }

    let activo = true

    async function cargar() {
      const resultado = await listarHistorial(usuarioActivo)
      if (!activo) return
      setHistorial(resultado.items)
      setErrorHistorial(resultado.error)
    }

    cargar()
    return () => {
      activo = false
    }
  }, [listarHistorial, usuarioActivo])

  async function onEnviar(event) {
    event.preventDefault()
    setCargando(true)
    setError('')
    const id = usuarioId.trim()
    setUsuarioActivo(id)
    const resultado = await preguntar(pregunta, id)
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
  }

  return (
    <section className="page" aria-busy={cargando}>
      <h1>Asistente</h1>
      <p>Pregunta sobre las guías. La respuesta usa solo lo que está en ellas.</p>
      <form className="formulario" onSubmit={onEnviar}>
        <label>
          Usuario
          <input
            value={usuarioId}
            onChange={(event) => setUsuarioId(event.target.value)}
            onBlur={() => setUsuarioActivo(usuarioId.trim())}
          />
        </label>
        <label>
          Pregunta
          <textarea
            value={pregunta}
            rows={3}
            onChange={(event) => setPregunta(event.target.value)}
          />
        </label>
        <button type="submit" disabled={cargando}>
          {cargando ? 'Consultando…' : 'Enviar'}
        </button>
      </form>
      {cargando ? <p role="status">Consultando al asistente…</p> : null}
      {error ? <p role="alert">{error}</p> : null}
      {turnos.map((turno, indice) => (
        <article className="turno" key={`${turno.pregunta}-${indice}`}>
          <p>{turno.pregunta}</p>
          <p>{turno.respuesta}</p>
          {turno.fuentes.length === 0 ? (
            <p className="vacio">
              No hay fragmentos para citar. Prueba preguntando por el centro amurallado de Cartagena.
            </p>
          ) : (
            <details>
              <summary>Fuentes</summary>
              <ul>
                {turno.fuentes.map((fuente, fuenteIndice) => (
                  <li key={`${fuente.guia}-${fuenteIndice}`}>
                    <p>{fuente.guia}</p>
                    <p>Destino: {fuente.destino}</p>
                    <p>{fuente.fragmento}</p>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </article>
      ))}
      <h2>Últimas consultas</h2>
      {errorHistorial ? <p role="alert">{errorHistorial}</p> : null}
      {usuarioActivo && !errorHistorial && historial.length === 0 ? (
        <p className="vacio">Todavía no hay consultas guardadas.</p>
      ) : null}
      <ul className="historial">
        {historial.map((entrada, indice) => (
          <li className="turno" key={`${entrada.fecha}-${indice}`}>
            <p>{entrada.consulta}</p>
            <p>{entrada.fecha}</p>
            <p>{entrada.respuesta}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
