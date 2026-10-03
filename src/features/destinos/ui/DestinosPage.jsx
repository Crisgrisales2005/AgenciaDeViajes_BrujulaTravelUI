import { useState } from 'react'

export function DestinosPage({ listar }) {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function onCargar() {
    setCargando(true)
    const resultado = await listar()
    setItems(resultado.items)
    setError(resultado.error)
    setCargando(false)
  }

  return (
    <section className="page">
      <h1>Destinos</h1>
      <p>Los destinos se piden al backend a través del caso de uso.</p>
      <button type="button" onClick={onCargar} disabled={cargando}>
        {cargando ? 'Cargando…' : 'Cargar destinos'}
      </button>
      {error ? <p role="alert">{error}</p> : null}
      <ul>
        {items.map((destino) => (
          <li key={destino.id}>
            {destino.nombre} — {destino.ciudad}
          </li>
        ))}
      </ul>
    </section>
  )
}
