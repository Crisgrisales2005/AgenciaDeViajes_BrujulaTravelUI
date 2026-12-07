import { useEffect, useState } from 'react'
import { cantidad } from '../../../shared/formato.js'
import { Cargando, Fallo, Vacio } from '../../../shared/ui/Aviso.jsx'
import './GuiasPage.css'

// Agrupa las guías por destino. Los destinos y, dentro de cada uno, los títulos van en orden alfabético.
function porDestino(guias) {
  const grupos = new Map()
  for (const guia of guias) {
    const id = guia.destino?.id ?? ''
    if (!grupos.has(id)) grupos.set(id, { id, nombre: guia.destino?.nombre ?? 'Sin destino', guias: [] })
    grupos.get(id).guias.push(guia)
  }
  const ordenados = [...grupos.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  for (const grupo of ordenados) {
    grupo.guias.sort((a, b) => String(a.titulo).localeCompare(String(b.titulo), 'es'))
  }
  return ordenados
}

// destinoId: destino elegido al entrar (se viene de Destinos). La lista se puede cambiar en pantalla.
export function GuiasPage({ listar, destinoId = '', onAbrir, onVerDestino }) {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [elegido, setElegido] = useState(destinoId)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activo = true

    async function cargar() {
      const resultado = await listar()
      if (!activo) return
      setItems(resultado.items)
      setError(resultado.error)
      setCargando(false)
    }

    cargar()
    return () => {
      activo = false
    }
  }, [listar, intento])

  function reintentar() {
    setCargando(true)
    setError('')
    setIntento((previo) => previo + 1)
  }

  const grupos = porDestino(items)
  const visibles = elegido ? grupos.filter((grupo) => grupo.id === elegido) : grupos

  return (
    <section className="pagina" aria-busy={cargando}>
      <h1>Guías</h1>
      <p className="pagina__entrada">Qué ver, qué hacer, dónde comer y cómo moverse en cada destino.</p>
      {grupos.length > 1 ? (
        <div className="filtro">
          <label className="campo guias__filtro">
            Destino
            <select value={elegido} onChange={(event) => setElegido(event.target.value)}>
              <option value="">Todos los destinos</option>
              {grupos.map((grupo) => (
                <option key={grupo.id} value={grupo.id}>
                  {grupo.nombre}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : null}
      {cargando ? <Cargando>Cargando guías…</Cargando> : null}
      {error ? <Fallo onReintentar={reintentar}>{error}</Fallo> : null}
      {!cargando && !error && visibles.length === 0 ? <Vacio>Todavía no hay guías publicadas.</Vacio> : null}
      {visibles.map((grupo) => (
        <section className="guias__grupo" key={grupo.id} aria-label={`Guías de ${grupo.nombre}`}>
          <div className="guias__cabeza">
            <h2>{grupo.nombre}</h2>
            <span className="fecha">{cantidad(grupo.guias.length, 'guía', 'guías')}</span>
            {onVerDestino && grupo.id ? (
              <button type="button" className="camino" onClick={() => onVerDestino(grupo.id)}>
                Ver el destino
              </button>
            ) : null}
          </div>
          <ul className="guias__lista">
            {grupo.guias.map((guia) => {
              const fotos = guia.imagenes?.length ?? 0
              return (
                <li key={guia.id}>
                  <button type="button" className="guias__guia" onClick={() => onAbrir?.(guia.id)}>
                    <span className="guias__titulo">{guia.titulo}</span>
                    {fotos > 0 ? <span className="guias__fotos">{cantidad(fotos, 'foto', 'fotos')}</span> : null}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </section>
  )
}
