// El símbolo: un aro abierto hacia el noreste y una aguja con forma de hoja que sale por la abertura.
export function Simbolo({ className = '' }) {
  return (
    <svg className={`simbolo ${className}`.trim()} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path className="simbolo__aro" d="M52.46 19.46A24 24 0 1 1 44.54 11.54" />
      <g className="simbolo__aguja" transform="rotate(45 32 32)">
        <path className="simbolo__aguja-a" d="M32 2C39 14 41 24 40 32C39 41 35 47 32 52Z" />
        <path className="simbolo__aguja-b" d="M32 2C25 14 23 24 24 32C25 41 29 47 32 52Z" />
      </g>
      <circle className="simbolo__pivote" cx="32" cy="32" r="2.4" />
    </svg>
  )
}

// Símbolo y nombre. La tilde de la «ú» es la misma hoja de la aguja, por eso el nombre se dibuja
// con una «u» sin tilde y el texto real va aparte para los lectores de pantalla.
export function Marca({ sobreVerde = false, className = '' }) {
  const clases = ['marca', sobreVerde ? 'marca--sobre-verde' : '', className].filter(Boolean).join(' ')
  return (
    <span className={clases}>
      <Simbolo />
      <span className="marca__texto" aria-hidden="true">
        <span className="marca__nombre">
          Br
          <span className="marca__u">
            u
            <svg className="marca__tilde" viewBox="0 0 14 14" focusable="false">
              <path d="M12.6 1.4C8.6 1.7 3 5.2 1.4 12.6C7.6 11.6 12.2 7 12.6 1.4Z" />
            </svg>
          </span>
          jula
        </span>
        <span className="marca__travel">Travel</span>
      </span>
      <span className="solo-lectores">Brújula Travel</span>
    </span>
  )
}
