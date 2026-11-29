import { useEffect, useState } from 'react'

function fotosDe(guias, destinoId) {
  return guias
    .filter((guia) => guia.destino?.id === destinoId)
    .flatMap((guia) => (guia.imagenes || []).map((imagen) => ({ ...imagen, titulo: guia.titulo })))
}

export function DestinosPage({ listar, listarGuias }) {
  const [items, setItems] = useState([])
  const [guias, setGuias] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true

    async function cargar() {
      const destinos = await listar()
      const fotos = listarGuias ? await listarGuias() : { items: [], error: '' }
      if (!activo) return
      setItems(destinos.items)
      setGuias(fotos.items)
      setError(destinos.error || fotos.error)
      setCargando(false)
    }

    cargar()
    return () => {
      activo = false
    }
  }, [listar, listarGuias])

  return (
    <section className="page" aria-busy={cargando}>
      <h1>Destinos</h1>
      <p>Las fotos de cada destino aparecen con su descripción.</p>
      {cargando ? <p role="status">Cargando destinos…</p> : null}
      {error ? <p role="alert">{error}</p> : null}
      <ul>
        {items.map((destino) => {
          const fotos = fotosDe(guias, destino.id)
          return (
            <li key={destino.id}>
              <h2>
                {destino.nombre} — {destino.ciudad}
              </h2>
              {fotos.length > 0 ? (
                <div className="fotos">
                  {fotos.map((foto) => (
                    <figure key={foto.id}>
                      <img src={foto.url || foto.miniatura} alt={foto.pie || foto.titulo} />
                      <figcaption>{foto.pie || foto.titulo}</figcaption>
                    </figure>
                  ))}
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
