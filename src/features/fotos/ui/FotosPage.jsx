import { useEffect, useState } from 'react'
import { cantidad } from '../../../shared/formato.js'
import { Cargando, Fallo, Vacio } from '../../../shared/ui/Aviso.jsx'
import { Foto } from '../../../shared/ui/Foto.jsx'
import { destinosConFotos, filtrarFotos, fotosDeGuias } from '../model/fotos.js'
import './FotosPage.css'

// listarGuias lo pasa App: las fotos llegan dentro de las guías y fotos no importa esa carpeta.
// Con destinoId, guiaId o fotoUrl la galería entra ya filtrada (se viene de otra sección).
export function FotosPage({
  listarGuias,
  destinoId = '',
  guiaId = '',
  fotoUrl = '',
  onVerGuia,
  onVerDestino,
  onVerTodas,
}) {
  const [fotos, setFotos] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [elegido, setElegido] = useState(destinoId)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activo = true

    async function cargar() {
      const resultado = await listarGuias()
      if (!activo) return
      setFotos(fotosDeGuias(resultado.items))
      setError(resultado.error)
      setCargando(false)
    }

    cargar()
    return () => {
      activo = false
    }
  }, [listarGuias, intento])

  function reintentar() {
    setCargando(true)
    setError('')
    setIntento((previo) => previo + 1)
  }

  const acotada = Boolean(guiaId || fotoUrl)
  const visibles = filtrarFotos(fotos, { destinoId: acotada ? '' : elegido, guiaId, url: fotoUrl })
  const destinos = destinosConFotos(fotos)

  return (
    <section className="pagina" aria-busy={cargando}>
      <h1>Fotos</h1>
      <p className="pagina__entrada">Las fotos de las guías, cada una con su autor y su licencia.</p>
      {acotada ? (
        <p className="filtro">
          <span className="filtro__actual">{fotoUrl ? 'La foto que encontraste' : 'Fotos de una guía'}</span>
          {onVerTodas ? (
            <button type="button" className="boton boton--suave" onClick={onVerTodas}>
              Ver todas las fotos
            </button>
          ) : null}
        </p>
      ) : destinos.length > 1 ? (
        <div className="filtro">
          <label className="campo fotos__filtro">
            Destino
            <select value={elegido} onChange={(event) => setElegido(event.target.value)}>
              <option value="">Todos los destinos</option>
              {destinos.map((destino) => (
                <option key={destino.id} value={destino.id}>
                  {destino.nombre}
                </option>
              ))}
            </select>
          </label>
          <span className="fecha">{cantidad(visibles.length, 'foto', 'fotos')}</span>
        </div>
      ) : null}
      {cargando ? <Cargando>Cargando fotos…</Cargando> : null}
      {error ? <Fallo onReintentar={reintentar}>{error}</Fallo> : null}
      {!cargando && !error && visibles.length === 0 ? <Vacio>No hay fotos para mostrar.</Vacio> : null}
      <ul className={fotoUrl ? 'galeria galeria--una' : 'galeria'}>
        {visibles.map((foto) => (
          <li key={foto.id}>
            <Foto foto={foto} grande={Boolean(fotoUrl)}>
              <span className="acciones">
                {onVerDestino && foto.destino?.id ? (
                  <button type="button" className="camino" onClick={() => onVerDestino(foto.destino.id)}>
                    {foto.destino.nombre}
                  </button>
                ) : null}
                {onVerGuia && foto.guias[0] ? (
                  <button type="button" className="camino" onClick={() => onVerGuia(foto.guias[0].id)}>
                    Ver la guía
                  </button>
                ) : null}
              </span>
            </Foto>
          </li>
        ))}
      </ul>
    </section>
  )
}
