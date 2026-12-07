import { useEffect, useState } from 'react'
import { cantidad } from '../../../shared/formato.js'
import { Cargando, Fallo, Vacio } from '../../../shared/ui/Aviso.jsx'
import { Foto } from '../../../shared/ui/Foto.jsx'
import './DestinosPage.css'

const unDecimal = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

// Una foto puede estar en varias guías del destino (la misma sección en español y en inglés): se muestra una vez.
function fotosDe(guias, destinoId) {
  const vistas = new Set()
  return guias
    .filter((guia) => guia.destino?.id === destinoId)
    .flatMap((guia) => (guia.imagenes || []).map((imagen) => ({ ...imagen, titulo: guia.titulo })))
    .filter((foto) => !vistas.has(foto.id) && vistas.add(foto.id))
}

// La región no siempre existe en el modelo; si falta, solo se muestra el país.
function lugarDe(ubicacion) {
  if (!ubicacion) return ''
  return [ubicacion.region, ubicacion.pais].filter(Boolean).join(', ')
}

function estrellas(promedio) {
  const llenas = Math.max(0, Math.min(5, Math.round(promedio)))
  return '★'.repeat(llenas) + '☆'.repeat(5 - llenas)
}

// La foto grande y, si hay más, una tira de miniaturas para cambiarla.
function FotosDelDestino({ fotos }) {
  const [elegida, setElegida] = useState(0)
  const foto = fotos[Math.min(elegida, fotos.length - 1)]
  return (
    <div className="destino__fotos">
      <Foto foto={foto} grande className="destino__foto" />
      {fotos.length > 1 ? (
        <ul className="destino__tira">
          {fotos.map((otra, indice) => (
            <li key={otra.id}>
              <button
                type="button"
                aria-pressed={indice === elegida}
                aria-label={`Ver foto: ${otra.pie || otra.titulo}`}
                onClick={() => setElegida(indice)}
              >
                <img src={otra.miniatura || otra.url} alt="" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

// renderResenas(destino) lo pasa App: destinos no importa archivos internos de la carpeta de reseñas.
// destinoId: si llega, solo se muestra ese destino (se viene de una guía, una foto o un paquete).
export function DestinosPage({
  listar,
  listarGuias,
  renderResenas,
  destinoId = '',
  onVerGuias,
  onVerFotos,
  onVerTodos,
}) {
  const [items, setItems] = useState([])
  const [conResenas, setConResenas] = useState(() => new Set())
  const [guias, setGuias] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [intento, setIntento] = useState(0)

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
  }, [listar, listarGuias, intento])

  function reintentar() {
    setCargando(true)
    setError('')
    setIntento((previo) => previo + 1)
  }

  function alternarResenas(id) {
    setConResenas((previos) => {
      const siguientes = new Set(previos)
      if (siguientes.has(id)) siguientes.delete(id)
      else siguientes.add(id)
      return siguientes
    })
  }

  const visibles = destinoId ? items.filter((destino) => destino.id === destinoId) : items

  return (
    <section className="pagina" aria-busy={cargando}>
      <h1>Destinos</h1>
      <p className="pagina__entrada">Lugares de Colombia, con sus fotos y lo que opinan quienes ya fueron.</p>
      {destinoId && onVerTodos ? (
        <p className="filtro">
          <button type="button" className="boton boton--suave" onClick={onVerTodos}>
            Ver todos los destinos
          </button>
        </p>
      ) : null}
      {cargando ? <Cargando>Cargando destinos…</Cargando> : null}
      {error ? <Fallo onReintentar={reintentar}>{error}</Fallo> : null}
      {!cargando && !error && visibles.length === 0 ? <Vacio>Todavía no hay destinos registrados.</Vacio> : null}
      <ul className="destinos">
        {visibles.map((destino) => {
          const fotos = fotosDe(guias, destino.id)
          const lugar = lugarDe(destino.ubicacion)
          const abiertas = conResenas.has(destino.id)
          return (
            <li key={destino.id} className={fotos.length > 0 ? 'tarjeta destino' : 'tarjeta destino destino--sin-fotos'}>
              {fotos.length > 0 ? <FotosDelDestino fotos={fotos} /> : null}
              <div className="destino__texto">
                {lugar ? <p className="lugar">{lugar}</p> : null}
                <h2>{destino.nombre}</h2>
                {destino.descripcion ? <p>{destino.descripcion}</p> : null}
                {destino.total_resenas > 0 ? (
                  <p className="calificacion">
                    <span className="calificacion__estrellas" aria-hidden="true">
                      {estrellas(destino.calificacion_promedio)}
                    </span>
                    {unDecimal.format(destino.calificacion_promedio)} ·{' '}
                    {cantidad(destino.total_resenas, 'reseña', 'reseñas')}
                  </p>
                ) : null}
                <div className="acciones">
                  {renderResenas ? (
                    <button
                      type="button"
                      className="boton boton--secundario"
                      aria-expanded={abiertas}
                      onClick={() => alternarResenas(destino.id)}
                    >
                      {abiertas ? 'Ocultar reseñas' : 'Ver reseñas'}
                    </button>
                  ) : null}
                  {onVerGuias ? (
                    <button type="button" className="camino" onClick={() => onVerGuias(destino)}>
                      Guías de {destino.nombre}
                    </button>
                  ) : null}
                  {onVerFotos && fotos.length > 0 ? (
                    <button type="button" className="camino" onClick={() => onVerFotos(destino)}>
                      Fotos de {destino.nombre}
                    </button>
                  ) : null}
                </div>
                {renderResenas && abiertas ? renderResenas(destino) : null}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
