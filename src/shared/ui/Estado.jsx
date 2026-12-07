// Etiqueta de estado. El color sale de la clase estado-<valor> (ver Shell.css).
export function Estado({ valor }) {
  if (!valor) return null
  return <span className={`estado estado-${valor}`}>{valor}</span>
}
