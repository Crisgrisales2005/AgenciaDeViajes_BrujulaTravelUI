// Pictogramas de línea de la marca. Son decorativos: el texto de al lado dice lo mismo.
const TRAZOS = {
  asistente: (
    <>
      <path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V15a2.5 2.5 0 0 1-2-2.5z" />
      <path d="M9 9.6h6M9 12h3.5" />
    </>
  ),
  buscador: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="M15.6 15.6 20 20" />
    </>
  ),
  guias: (
    <>
      <path d="M4 6c2.6-1 5.2-.9 8 .8 2.8-1.7 5.4-1.8 8-.8v11.6c-2.6-1-5.2-.9-8 .8-2.8-1.7-5.4-1.8-8-.8z" />
      <path d="M12 6.8v11.6" />
    </>
  ),
  fotos: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="2.2" />
      <path d="m4.4 16.4 4.2-4.3 3.4 3.4 2.4-2.3 5.2 5" />
      <circle cx="15.4" cy="9.4" r="1.2" />
    </>
  ),
  destinos: (
    <>
      <path d="M12 21s6.5-5.7 6.5-10.6a6.5 6.5 0 1 0-13 0C5.5 15.3 12 21 12 21z" />
      <circle cx="12" cy="10.4" r="2.3" />
    </>
  ),
  reservas: (
    <>
      <path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z" />
      <path d="M14.5 6.6v2M14.5 11v2M14.5 15.4v2" />
    </>
  ),
  paquetes: (
    <>
      <rect x="4" y="8" width="16" height="11.5" rx="2.2" />
      <path d="M9 8V6.5A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.5V8M4 13.2h16" />
    </>
  ),
  cuenta: (
    <>
      <circle cx="12" cy="8.8" r="3.6" />
      <path d="M5 20c.9-3.6 3.8-5.2 7-5.2s6.1 1.6 7 5.2" />
    </>
  ),
  incidentes: (
    <>
      <path d="M12 4.6 20.4 19H3.6z" />
      <path d="M12 10.2v4.2M12 16.7v.1" />
    </>
  ),
  agentes: (
    <>
      <path d="M5 13.5V12a7 7 0 0 1 14 0v1.5" />
      <path d="M5 13h2.4v4.6H6.5A1.5 1.5 0 0 1 5 16.1zM19 13h-2.4v4.6h.9a1.5 1.5 0 0 0 1.5-1.5z" />
      <path d="M17.5 17.6c0 1.5-1.6 2.4-4 2.4" />
    </>
  ),
}

export function Icono({ nombre, className = '' }) {
  const trazo = TRAZOS[nombre]
  if (!trazo) return null
  return (
    <svg
      className={`icono ${className}`.trim()}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {trazo}
    </svg>
  )
}
