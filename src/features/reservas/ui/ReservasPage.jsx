import { useState } from 'react'

export function ReservasPage({ listar }) {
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
      <h1>Reservas</h1>
      <p>Las reservas se piden al backend a través del caso de uso.</p>
      <button type="button" onClick={onCargar} disabled={cargando}>
        {cargando ? 'Cargando…' : 'Cargar reservas'}
      </button>
      {error ? <p role="alert">{error}</p> : null}
      <ul>
        {items.map((reserva) => (
          <li key={reserva.id}>
            {reserva.destinoNombre ?? reserva.destinoId} — {reserva.fechaSalida}
          </li>
        ))}
      </ul>
    </section>
  )
}
