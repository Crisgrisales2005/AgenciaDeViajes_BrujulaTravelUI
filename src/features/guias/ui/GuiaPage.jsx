import { useEffect, useState } from 'react'
import { fechaLegible, idiomaLegible } from '../../../shared/formato.js'
import { Cargando, Fallo } from '../../../shared/ui/Aviso.jsx'
import { Foto } from '../../../shared/ui/Foto.jsx'
import './GuiaPage.css'

// El texto llega en líneas. Una línea corta que termina en dos puntos es un subtítulo de la guía.
function bloques(contenido) {
  return String(contenido ?? '')
    .split(/\n+/)
    .map((linea) => linea.trim())
    .filter(Boolean)
    .map((linea) =>
      linea.length <= 60 && linea.endsWith(':') ? { subtitulo: linea.slice(0, -1) } : { parrafo: linea },
    )
}

// Se abre por identificador (guiaId) o, cuando se viene del asistente, por título y destino.
// App la monta con una key distinta por guía: cada una empieza en "cargando".
export function GuiaPage({ guiaId = '', titulo = '', destinoNombre = '', obtener, obtenerPorTitulo, onVerDestino, onVerFotos }) {
  const [guia, setGuia] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true

    async function cargar() {
      const resultado = guiaId ? await obtener(guiaId) : await obtenerPorTitulo(titulo, destinoNombre)
      if (!activo) return
      setGuia(resultado.guia)
      setError(resultado.error)
      setCargando(false)
    }

    cargar()
    return () => {
      activo = false
    }
  }, [obtener, obtenerPorTitulo, guiaId, titulo, destinoNombre])

  const fotos = guia?.imagenes ?? []
  const etiquetas = guia?.etiquetas ?? []

  return (
    <article className="pagina guia" aria-busy={cargando}>
      <p className="rotulo">Guía</p>
      <h1>{guia?.titulo ?? (titulo || 'Guía')}</h1>
      {cargando ? <Cargando>Cargando la guía…</Cargando> : null}
      {error ? <Fallo>{error}</Fallo> : null}
      {guia ? (
        <>
          <p className="guia__datos">
            {guia.destino?.nombre ? (
              onVerDestino ? (
                <button type="button" className="camino" onClick={() => onVerDestino(guia.destino.id)}>
                  {guia.destino.nombre}
                </button>
              ) : (
                <span className="lugar">{guia.destino.nombre}</span>
              )
            ) : null}
            {guia.idioma ? <span>{idiomaLegible(guia.idioma)}</span> : null}
            {guia.fecha ? <time dateTime={guia.fecha}>{fechaLegible(guia.fecha)}</time> : null}
          </p>
          {etiquetas.length > 0 ? (
            <ul className="etiquetas" aria-label="Etiquetas">
              {etiquetas.map((etiqueta) => (
                <li key={etiqueta}>{etiqueta}</li>
              ))}
            </ul>
          ) : null}

          {fotos.length > 0 ? (
            <div className="guia__fotos">
              <ul className="galeria">
                {fotos.map((foto) => (
                  <li key={foto.id}>
                    <Foto foto={foto} />
                  </li>
                ))}
              </ul>
              {onVerFotos ? (
                <p className="acciones">
                  <button type="button" className="camino" onClick={() => onVerFotos(guia)}>
                    Ver estas fotos en Fotos
                  </button>
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="guia__texto">
            {bloques(guia.contenido).map((bloque, indice) =>
              bloque.subtitulo ? (
                <h2 key={`${indice}-${bloque.subtitulo}`}>{bloque.subtitulo}</h2>
              ) : (
                <p key={`${indice}-${bloque.parrafo.slice(0, 16)}`}>{bloque.parrafo}</p>
              ),
            )}
          </div>

          {guia.fuente ? (
            <p className="guia__fuente">
              Texto: <a href={guia.fuente.url} target="_blank" rel="noreferrer">{guia.fuente.nombre}</a>
              {guia.fuente.autor ? ` · ${guia.fuente.autor}` : ''} · {guia.fuente.licencia}
            </p>
          ) : null}
        </>
      ) : null}
    </article>
  )
}
