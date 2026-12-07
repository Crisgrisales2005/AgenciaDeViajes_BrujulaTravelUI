import { useState } from 'react'
import { Marca } from './Marca.jsx'

function porZona(secciones) {
  const zonas = []
  for (const seccion of secciones) {
    const zona = zonas.find((grupo) => grupo.nombre === seccion.zona)
    if (zona) zona.secciones.push(seccion)
    else zonas.push({ nombre: seccion.zona, secciones: [seccion] })
  }
  return zonas
}

// Marco de todas las pantallas menos Inicio: cabecera con el menú, rastro con «Volver»,
// el contenido y, al final, los caminos que salen de la sección.
//   secciones: [{ id, nombre, zona }]  ·  rastro: [{ nombre, seccion? }]  ·  siguientes: [{ id, nombre }]
export function Shell({ seccion, secciones = [], rastro = [], siguientes = [], onNavigate, onVolver, children }) {
  const [menuAbierto, setMenuAbierto] = useState(false)

  function ir(destino) {
    setMenuAbierto(false)
    onNavigate(destino)
  }

  // Inicio es el mapa completo: no lleva cabecera ni rastro.
  if (seccion === 'inicio') {
    return (
      <main id="contenido" className="lienzo lienzo--inicio" tabIndex={-1}>
        {children}
      </main>
    )
  }

  return (
    <>
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <header className="barra">
        <button type="button" className="barra__marca" onClick={() => ir('inicio')}>
          <Marca sobreVerde />
          <span className="solo-lectores">, ir a Inicio</span>
        </button>
        <button
          type="button"
          className="barra__menu"
          aria-expanded={menuAbierto}
          aria-controls="menu-secciones"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
        >
          Secciones
        </button>
        <nav
          id="menu-secciones"
          className={menuAbierto ? 'barra__nav es-abierta' : 'barra__nav'}
          aria-label="Secciones"
        >
          {porZona(secciones).map((zona) => (
            <ul key={zona.nombre} aria-label={zona.nombre}>
              {zona.secciones.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={seccion === item.id ? 'page' : undefined}
                    onClick={() => ir(item.id)}
                  >
                    {item.nombre}
                  </button>
                </li>
              ))}
            </ul>
          ))}
        </nav>
      </header>

      <nav className="rastro" aria-label="Dónde estás">
        {onVolver ? (
          <button type="button" className="boton boton--suave" onClick={onVolver}>
            ← Volver
          </button>
        ) : null}
        <ol>
          <li>
            <button type="button" className="rastro__enlace" onClick={() => ir('inicio')}>
              Inicio
            </button>
          </li>
          {rastro.map((paso) => (
            <li key={paso.nombre}>
              {paso.seccion ? (
                <button type="button" className="rastro__enlace" onClick={() => ir(paso.seccion)}>
                  {paso.nombre}
                </button>
              ) : (
                <span aria-current="location">{paso.nombre}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <main id="contenido" className="lienzo" tabIndex={-1}>
        {children}
      </main>

      {siguientes.length > 0 ? (
        <nav className="siguiente" aria-label="Caminos desde esta sección">
          <span className="siguiente__rotulo">Desde aquí puedes seguir a</span>
          {siguientes.map((item) => (
            <button key={item.id} type="button" onClick={() => ir(item.id)}>
              {item.nombre}
              <span aria-hidden="true"> →</span>
            </button>
          ))}
        </nav>
      ) : null}
    </>
  )
}
