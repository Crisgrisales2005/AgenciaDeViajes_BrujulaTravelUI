import { useState } from 'react'
import { Icono } from '../shared/ui/Icono.jsx'
import { Marca } from '../shared/ui/Marca.jsx'
import './Inicio.css'

// Inicio solo muestra la marca y el mapa de secciones: no pide datos al backend.
// En escritorio las tarjetas se colocan en una cuadrícula y las líneas dibujan los caminos;
// en móvil van en una columna y cada tarjeta dice a dónde lleva.

// [fila, columna] de cada sección en la cuadrícula de escritorio.
const LUGAR = {
  buscador: [1, 1],
  guias: [1, 2],
  destinos: [1, 3],
  asistente: [2, 1],
  fotos: [2, 2],
  cuenta: [3, 1],
  reservas: [3, 2],
  paquetes: [3, 3],
  incidentes: [4, 1],
  agentes: [4, 2],
}
const HOTELES = [3, 4]
const FILA_DE_ZONA = { Descubrir: 1, Viajar: 3 }

const enLista = new Intl.ListFormat('es', { style: 'long', type: 'conjunction' })

// Centro de una casilla en el lienzo de las líneas (cada casilla mide 100 × 100).
function centro([fila, columna]) {
  return { x: columna * 100 - 50, y: fila * 100 - 50 }
}

// Curvas de nivel del fondo. La semilla es fija: el dibujo es siempre el mismo.
function relieve() {
  let semilla = 20261
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647
  const cumbres = [
    [1010, 150, 15, 34, 26],
    [150, 720, 13, 40, 28],
    [640, 430, 5, 30, 22],
  ]
  const curvas = []
  for (const [cx, cy, anillos, radio, paso] of cumbres) {
    const fase = [azar() * 6.28, azar() * 6.28, azar() * 6.28]
    for (let k = 0; k < anillos; k += 1) {
      const base = radio + k * paso
      let trazo = ''
      for (let i = 0; i <= 96; i += 1) {
        const t = (i / 96) * Math.PI * 2
        const r =
          base *
          (1 +
            0.11 * Math.sin(2 * t + fase[0] + k * 0.11) +
            0.06 * Math.sin(3 * t + fase[1] - k * 0.07) +
            0.035 * Math.sin(5 * t + fase[2] + k * 0.2))
        trazo += `${i ? 'L' : 'M'}${(cx + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t) * 0.8).toFixed(1)}`
      }
      curvas.push(`${trazo}Z`)
    }
  }
  return curvas
}

const CURVAS = relieve()

export function Inicio({ secciones, caminos, onNavigate }) {
  const [activa, setActiva] = useState('')
  const nombres = new Map(secciones.map((seccion) => [seccion.id, seccion.nombre]))
  const zonas = [...new Set(secciones.map((seccion) => seccion.zona))]

  return (
    <section className="inicio">
      <svg className="inicio__relieve" viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {CURVAS.map((curva) => (
          <path key={curva.slice(0, 24)} d={curva} />
        ))}
      </svg>

      <div className="inicio__marco">
        <h1 className="inicio__marca">
          <Marca sobreVerde />
        </h1>

        <nav className="mapa" aria-label="Secciones">
          <svg className="mapa__rutas" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true">
            {caminos.map(([desde, hasta], orden) => {
              const a = centro(LUGAR[desde])
              const b = centro(LUGAR[hasta])
              return (
                <line
                  key={`${desde}-${hasta}`}
                  className={activa === desde || activa === hasta ? 'es-activa' : undefined}
                  style={{ '--orden': orden }}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                />
              )
            })}
            <line
              className="es-interna"
              style={{ '--orden': caminos.length }}
              x1={centro(LUGAR.paquetes).x}
              y1={centro(LUGAR.paquetes).y}
              x2={centro(HOTELES).x}
              y2={centro(HOTELES).y}
            />
          </svg>

          {zonas.map((zona) => (
            <div className="mapa__grupo" key={zona}>
              <p className="mapa__zona" style={{ '--fila': FILA_DE_ZONA[zona] }}>
                {zona}
              </p>
              {secciones
                .filter((seccion) => seccion.zona === zona)
                .map((seccion, orden) => {
                  const [fila, columna] = LUGAR[seccion.id]
                  const lleva = `Lleva a ${enLista.format(seccion.llevaA.map((id) => nombres.get(id)))}`
                  return (
                    <button
                      key={seccion.id}
                      type="button"
                      className={seccion.abre ? 'parada parada--paso' : 'parada'}
                      style={{ '--fila': fila, '--columna': columna, '--orden': orden + fila }}
                      onClick={() => onNavigate(seccion.abre ?? seccion.id)}
                      onMouseEnter={() => setActiva(seccion.id)}
                      onMouseLeave={() => setActiva('')}
                      onFocus={() => setActiva(seccion.id)}
                      onBlur={() => setActiva('')}
                    >
                      <span className="parada__icono">
                        <Icono nombre={seccion.id} />
                      </span>
                      <span className="parada__texto">
                        {seccion.nombre}
                        <span className="solo-lectores">. </span>
                        {seccion.nota ? (
                          <small className="parada__nota">{seccion.nota}</small>
                        ) : (
                          <small className="parada__lleva">{lleva}</small>
                        )}
                      </span>
                      {seccion.abre ? null : (
                        <span className="parada__flecha" aria-hidden="true">
                          →
                        </span>
                      )}
                    </button>
                  )
                })}
            </div>
          ))}

          <p className="interna" style={{ '--fila': HOTELES[0], '--columna': HOTELES[1] }}>
            Hoteles
            <small>dentro del paquete</small>
          </p>

          <svg className="rosa" viewBox="0 0 200 200" aria-hidden="true">
            <path className="rosa__aro" d="M163.9 55.3A78 78 0 1 1 144.7 36.1" />
            <circle className="rosa__aro rosa__aro--fino" cx="100" cy="100" r="58" />
            <g className="rosa__marcas">
              <line x1="100" y1="30" x2="100" y2="41" />
              <line x1="170" y1="100" x2="159" y2="100" />
              <line x1="100" y1="170" x2="100" y2="159" />
              <line x1="30" y1="100" x2="41" y2="100" />
              <line x1="149.5" y1="149.5" x2="145.3" y2="145.3" />
              <line x1="50.5" y1="149.5" x2="54.7" y2="145.3" />
              <line x1="50.5" y1="50.5" x2="54.7" y2="54.7" />
            </g>
            <text x="100" y="14">N</text>
            <g className="rosa__aguja">
              <path fill="#f2b705" d="M100 6C114 44 118 76 116.5 100C114.5 124 107 143 100 156Z" />
              <path fill="#ffd75e" d="M100 6C86 44 82 76 83.5 100C85.5 124 93 143 100 156Z" />
            </g>
            <circle cx="100" cy="100" r="6" fill="#0b4534" />
          </svg>

          <ul className="leyenda" aria-hidden="true">
            <li>
              <svg viewBox="0 0 34 10">
                <line x1="2" y1="5" x2="32" y2="5" strokeDasharray="5 8" />
              </svg>
              Camino entre secciones
            </li>
            <li>
              <svg viewBox="0 0 34 10">
                <line x1="2" y1="5" x2="32" y2="5" strokeDasharray="1 7" />
              </svg>
              Se ve dentro de otra pantalla
            </li>
          </ul>
        </nav>
      </div>
    </section>
  )
}
