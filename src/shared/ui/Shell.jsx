export function Shell({ seccion, onNavigate, children }) {
  return (
    <>
      <header className="topbar">
        <strong>Brújula Travel</strong>
        <nav>
          <button
            type="button"
            aria-current={seccion === 'inicio' ? 'page' : undefined}
            onClick={() => onNavigate('inicio')}
          >
            Inicio
          </button>
          <button
            type="button"
            aria-current={seccion === 'destinos' ? 'page' : undefined}
            onClick={() => onNavigate('destinos')}
          >
            Destinos
          </button>
          <button
            type="button"
            aria-current={seccion === 'reservas' ? 'page' : undefined}
            onClick={() => onNavigate('reservas')}
          >
            Reservas
          </button>
          <button
            type="button"
            aria-current={seccion === 'asistente' ? 'page' : undefined}
            onClick={() => onNavigate('asistente')}
          >
            Asistente
          </button>
          <button
            type="button"
            aria-current={seccion === 'buscador' ? 'page' : undefined}
            onClick={() => onNavigate('buscador')}
          >
            Buscador
          </button>
        </nav>
      </header>
      <main>{children}</main>
    </>
  )
}
