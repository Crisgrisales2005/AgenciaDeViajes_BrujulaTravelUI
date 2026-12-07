import { useEffect, useState } from 'react'
import { fechaLegible } from '../../../shared/formato.js'
import { Cargando, Fallo, Vacio } from '../../../shared/ui/Aviso.jsx'
import './ResenasDestino.css'

export const RESENAS_POR_PAGINA = 5

function estrellas(calificacion) {
  return '★'.repeat(calificacion) + '☆'.repeat(5 - calificacion)
}

export function ResenasDestino({ destinoId, nombre, listar }) {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [hayMas, setHayMas] = useState(false)

  useEffect(() => {
    let activo = true

    async function cargar() {
      const resultado = await listar(destinoId, { skip: 0, limit: RESENAS_POR_PAGINA })
      if (!activo) return
      setItems(resultado.items)
      setError(resultado.error)
      setHayMas(resultado.items.length === RESENAS_POR_PAGINA)
      setCargando(false)
    }

    cargar()
    return () => {
      activo = false
    }
  }, [destinoId, listar])

  async function cargarMas() {
    setCargando(true)
    const resultado = await listar(destinoId, { skip: items.length, limit: RESENAS_POR_PAGINA })
    setItems((previas) => [...previas, ...resultado.items])
    setError(resultado.error)
    setHayMas(!resultado.error && resultado.items.length === RESENAS_POR_PAGINA)
    setCargando(false)
  }

  return (
    <section className="resenas" aria-label={`Reseñas de ${nombre}`} aria-busy={cargando}>
      {cargando && items.length === 0 ? <Cargando>Cargando reseñas…</Cargando> : null}
      {error ? <Fallo>{error}</Fallo> : null}
      {!cargando && !error && items.length === 0 ? <Vacio>Este destino todavía no tiene reseñas.</Vacio> : null}
      <ul>
        {items.map((resena) => (
          <li key={resena.id}>
            <p className="resenas__estrellas" aria-label={`${resena.calificacion} de 5`}>
              {estrellas(resena.calificacion)}
            </p>
            {resena.comentario ? <p>{resena.comentario}</p> : null}
            <p className="fecha">
              <time dateTime={resena.fecha}>{fechaLegible(resena.fecha)}</time>
            </p>
          </li>
        ))}
      </ul>
      {hayMas ? (
        <button type="button" className="boton boton--suave" onClick={cargarMas} disabled={cargando}>
          {cargando ? 'Cargando…' : 'Cargar más reseñas'}
        </button>
      ) : null}
    </section>
  )
}
