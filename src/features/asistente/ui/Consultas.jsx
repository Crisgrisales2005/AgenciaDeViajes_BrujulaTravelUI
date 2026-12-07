import { useEffect, useState } from 'react'
import { fechaLegible } from '../../../shared/formato.js'
import { Fallo, Vacio } from '../../../shared/ui/Aviso.jsx'
import './Consultas.css'

// Las últimas consultas de una cuenta al asistente, de la más reciente a la más antigua.
// vez: al cambiar vuelve a pedirlas (el asistente la sube después de cada respuesta).
export function Consultas({ listar, usuarioId = '', vez = 0 }) {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [cargado, setCargado] = useState(false)

  useEffect(() => {
    if (!listar || !usuarioId) return undefined
    let activo = true

    async function cargar() {
      const resultado = await listar(usuarioId)
      if (!activo) return
      setItems(resultado.items)
      setError(resultado.error)
      setCargado(true)
    }

    cargar()
    return () => {
      activo = false
    }
  }, [listar, usuarioId, vez])

  if (!listar || !usuarioId) return null

  return (
    <>
      {error ? <Fallo>{error}</Fallo> : null}
      {cargado && !error && items.length === 0 ? <Vacio>Todavía no hay consultas guardadas.</Vacio> : null}
      <ul className="consultas">
        {items.map((entrada, indice) => (
          <li className="tarjeta" key={`${entrada.fecha}-${indice}`}>
            <p className="consultas__pregunta">{entrada.consulta}</p>
            <p className="fecha">
              <time dateTime={entrada.fecha}>{fechaLegible(entrada.fecha)}</time>
            </p>
            <p>{entrada.respuesta}</p>
          </li>
        ))}
      </ul>
    </>
  )
}
