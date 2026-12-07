import { Icono } from './Icono.jsx'
import { Simbolo } from './Marca.jsx'

// Los tres estados que tiene cualquier pantalla que pide datos: cargando, vacío y error.

export function Cargando({ children }) {
  return (
    <p className="aviso aviso--carga" role="status">
      <Simbolo className="aviso__brujula" />
      {children}
    </p>
  )
}

export function Vacio({ children }) {
  return <p className="aviso aviso--vacio">{children}</p>
}

// onReintentar es opcional: sin él solo se muestra el mensaje.
export function Fallo({ children, onReintentar }) {
  return (
    <div className="aviso aviso--error">
      <Icono nombre="incidentes" className="aviso__icono" />
      <div>
        <p role="alert">{children}</p>
        {onReintentar ? (
          <button type="button" className="boton boton--secundario" onClick={onReintentar}>
            Reintentar
          </button>
        ) : null}
      </div>
    </div>
  )
}
