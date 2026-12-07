// La licencia de cada foto exige citar al autor: el crédito va siempre junto a la imagen.
function credito(foto) {
  return [foto.autor, foto.licencia].filter(Boolean).join(' · ')
}

// grande: usa la imagen de mayor tamaño (url); si no, la miniatura. children: enlaces de la foto.
export function Foto({ foto, grande = false, className = '', children }) {
  const origen = grande ? foto.url || foto.miniatura : foto.miniatura || foto.url
  const pie = foto.pie || foto.titulo || ''
  const autoria = credito(foto)
  return (
    <figure className={`foto ${className}`.trim()}>
      <img src={origen} alt={pie} loading="lazy" />
      <figcaption>
        {pie ? <span className="foto__pie">{pie}</span> : null}
        {autoria ? <small className="credito">Foto: {autoria}</small> : null}
        {children}
      </figcaption>
    </figure>
  )
}
