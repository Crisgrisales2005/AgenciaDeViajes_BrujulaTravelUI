import { useEffect, useState } from 'react'
import { Cargando, Fallo, Vacio } from '../../../shared/ui/Aviso.jsx'
import { Foto } from '../../../shared/ui/Foto.jsx'
import './BuscadorPage.css'

const TIPOS = [
  { valor: 'texto-texto', nombre: 'Texto en las guías' },
  { valor: 'texto-imagen', nombre: 'Fotos por descripción' },
  { valor: 'imagen-imagen', nombre: 'Fotos parecidas a una foto' },
]

const SUGERENCIAS = {
  'texto-texto': 'No hay resultados. Prueba con «centro amurallado» y el idioma español.',
  'texto-imagen': 'No hay fotos. Prueba con «murallas» o «playa».',
  'imagen-imagen': 'No hay fotos parecidas. Prueba con otra foto del lugar.',
}

const dosDecimales = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function esImagen(item) {
  return Boolean(item.miniatura || item.url)
}

// onVerGuia(guiaId), onVerDestino(destinoId) y onVerFoto(url) abren el resultado en su sección.
export function BuscadorPage({ buscar, onVerGuia, onVerDestino, onVerFoto }) {
  const [tipo, setTipo] = useState('texto-texto')
  const [consulta, setConsulta] = useState('')
  const [idioma, setIdioma] = useState('')
  const [etiquetas, setEtiquetas] = useState('')
  const [archivo, setArchivo] = useState(null)
  const [vistaPrevia, setVistaPrevia] = useState('')
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [buscado, setBuscado] = useState(false)

  useEffect(() => {
    return () => {
      if (vistaPrevia) URL.revokeObjectURL(vistaPrevia)
    }
  }, [vistaPrevia])

  function onTipo(event) {
    setTipo(event.target.value)
    setItems([])
    setError('')
    setBuscado(false)
  }

  function onArchivo(event) {
    const elegido = event.target.files?.[0] ?? null
    setArchivo(elegido)
    setVistaPrevia((anterior) => {
      if (anterior) URL.revokeObjectURL(anterior)
      return elegido ? URL.createObjectURL(elegido) : ''
    })
  }

  async function onBuscar(event) {
    event.preventDefault()
    setCargando(true)
    setError('')
    const resultado = await buscar({ tipo, consulta, idioma, etiquetas, archivo })
    setCargando(false)
    setItems(resultado.items)
    setError(resultado.error)
    const hayEntrada = tipo === 'imagen-imagen' ? Boolean(archivo) : consulta.trim() !== ''
    setBuscado(!resultado.error && hayEntrada)
  }

  const sinResultados = buscado && !error && items.length === 0
  const fotos = items.filter(esImagen)
  const textos = items.filter((item) => !esImagen(item))

  return (
    <section className="pagina" aria-busy={cargando}>
      <h1>Buscador</h1>
      <p className="pagina__entrada">Busca en las guías por lo que dicen, o encuentra fotos por una descripción o por otra foto.</p>
      <form className="tarjeta formulario" onSubmit={onBuscar}>
        <fieldset className="tipos">
          <legend className="campo">Qué quieres encontrar</legend>
          {TIPOS.map((opcion) => (
            <label key={opcion.valor} className="tipos__opcion">
              <input
                type="radio"
                name="tipo"
                value={opcion.valor}
                checked={tipo === opcion.valor}
                onChange={onTipo}
              />
              <span>{opcion.nombre}</span>
            </label>
          ))}
        </fieldset>
        {tipo === 'imagen-imagen' ? (
          <label className="campo">
            Foto
            <input key="foto" type="file" accept="image/*" onChange={onArchivo} />
          </label>
        ) : (
          <label className="campo">
            Qué buscas
            <input key="consulta" value={consulta} onChange={(event) => setConsulta(event.target.value)} />
          </label>
        )}
        {vistaPrevia ? <img className="vista-previa" src={vistaPrevia} alt="Vista previa de la foto" /> : null}
        {tipo === 'texto-texto' ? (
          <div className="campos-en-fila">
            <label className="campo">
              Idioma
              <select value={idioma} onChange={(event) => setIdioma(event.target.value)}>
                <option value="">Cualquiera</option>
                <option value="es">Español</option>
                <option value="en">Inglés</option>
              </select>
            </label>
            <label className="campo">
              Etiquetas
              <input
                value={etiquetas}
                placeholder="historia, caribe"
                onChange={(event) => setEtiquetas(event.target.value)}
              />
            </label>
          </div>
        ) : null}
        <div>
          <button type="submit" className="boton boton--primario" disabled={cargando}>
            {cargando ? 'Buscando…' : 'Buscar'}
          </button>
        </div>
      </form>
      {cargando ? <Cargando>Buscando en las guías…</Cargando> : null}
      {error ? <Fallo>{error}</Fallo> : null}
      {sinResultados ? <Vacio>{SUGERENCIAS[tipo]}</Vacio> : null}

      {textos.length > 0 ? (
        <ul className="tarjetas resultados">
          {textos.map((item, indice) => (
            <li className="tarjeta" key={`${item.texto}-${indice}`}>
              {item.metadatos?.destino_nombre ? <p className="lugar">{item.metadatos.destino_nombre}</p> : null}
              <p>{item.texto}</p>
              <p className="resultados__afinidad">Coincidencia: {dosDecimales.format(Number(item.puntaje))}</p>
              <div className="acciones">
                {onVerGuia && item.metadatos?.doc_id ? (
                  <button type="button" className="camino" onClick={() => onVerGuia(item.metadatos.doc_id)}>
                    Ver la guía
                  </button>
                ) : null}
                {onVerDestino && item.metadatos?.destino_id ? (
                  <button type="button" className="camino" onClick={() => onVerDestino(item.metadatos.destino_id)}>
                    Ver el destino
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {fotos.length > 0 ? (
        <ul className="galeria resultados">
          {fotos.map((item, indice) => (
            <li key={`${item.url || item.miniatura}-${indice}`}>
              <Foto foto={{ ...item, pie: item.pie || 'Foto encontrada' }}>
                <span className="resultados__afinidad">Coincidencia: {dosDecimales.format(Number(item.puntaje))}</span>
                {onVerFoto && (item.url || item.miniatura) ? (
                  <span className="acciones">
                    <button type="button" className="camino" onClick={() => onVerFoto(item.url || item.miniatura)}>
                      Ver en Fotos
                    </button>
                  </span>
                ) : null}
              </Foto>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
