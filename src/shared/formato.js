// Cómo se escriben fechas, dinero y cantidades en toda la interfaz. Aquí no hay reglas de negocio.

const fechaLarga = new Intl.DateTimeFormat('es-CO', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const moneda = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})

const IDIOMAS = { es: 'Español', en: 'Inglés' }

// El backend entrega YYYY-MM-DD (a veces con hora). Lo que no tenga esa forma se muestra tal cual.
export function fechaLegible(valor) {
  const texto = String(valor ?? '')
  const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(texto)
  if (!partes) return texto
  return fechaLarga.format(new Date(Date.UTC(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3]))))
}

export function pesos(valor) {
  return moneda.format(Number(valor) || 0)
}

export function cantidad(numero, uno, varios) {
  return `${numero} ${numero === 1 ? uno : varios}`
}

export function idiomaLegible(codigo) {
  return IDIOMAS[codigo] ?? String(codigo ?? '')
}

// "transporte_terrestre" -> "Transporte terrestre". Los nombres con tilde van en cada pantalla.
export function conMayuscula(valor) {
  const texto = String(valor ?? '').replaceAll('_', ' ')
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}
