import { useEffect, useState } from 'react'

const SUGERENCIAS = {
  'texto-texto': 'No hay resultados. Prueba con «centro amurallado» y el idioma es.',
  'texto-imagen': 'No hay imágenes. Prueba con «murallas» o «playa».',
  'imagen-imagen': 'No hay imágenes parecidas. Prueba con otra foto del lugar.',
}

function esImagen(item) {
  return Boolean(item.miniatura || item.url)
}

export function BuscadorPage({ buscar }) {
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

  return (
    <section className="page" aria-busy={cargando}>
      <h1>Buscador</h1>
      <p>Busca en las guías por texto o por una foto, y filtra por idioma y etiquetas.</p>
      <form className="formulario" onSubmit={onBuscar}>
        <label>
          Tipo de búsqueda
          <select value={tipo} onChange={onTipo}>
            <option value="texto-texto">Texto → texto</option>
            <option value="texto-imagen">Texto → imagen</option>
            <option value="imagen-imagen">Imagen → imagen</option>
          </select>
        </label>
        {tipo === 'imagen-imagen' ? (
          <label>
            Foto
            <input key="foto" type="file" accept="image/*" onChange={onArchivo} />
          </label>
        ) : (
          <label>
            Consulta
            <input key="consulta" value={consulta} onChange={(event) => setConsulta(event.target.value)} />
          </label>
        )}
        {vistaPrevia ? (
          <img className="vista-previa" src={vistaPrevia} alt="Vista previa de la foto" />
        ) : null}
        {tipo === 'texto-texto' ? (
          <>
            <label>
              Idioma
              <input
                value={idioma}
                placeholder="es"
                onChange={(event) => setIdioma(event.target.value)}
              />
            </label>
            <label>
              Etiquetas
              <input
                value={etiquetas}
                placeholder="historia, caribe"
                onChange={(event) => setEtiquetas(event.target.value)}
              />
            </label>
          </>
        ) : null}
        <button type="submit" disabled={cargando}>
          {cargando ? 'Buscando…' : 'Buscar'}
        </button>
      </form>
      {cargando ? <p role="status">Buscando en las guías…</p> : null}
      {error ? <p role="alert">{error}</p> : null}
      {sinResultados ? <p className="vacio">{SUGERENCIAS[tipo]}</p> : null}
      <ul className="resultados">
        {items.map((item, indice) => (
          <li key={`${item.texto || item.url || item.pie}-${indice}`}>
            <p className="puntaje">Puntaje: {Number(item.puntaje).toFixed(2)}</p>
            {esImagen(item) ? (
              <>
                <img src={item.miniatura || item.url} alt={item.pie || 'Imagen encontrada'} />
                {item.pie ? <p>{item.pie}</p> : null}
              </>
            ) : (
              <>
                <p>{item.texto}</p>
                {item.metadatos?.destino_nombre ? <p>{item.metadatos.destino_nombre}</p> : null}
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
