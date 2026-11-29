const API_URL = import.meta.env.VITE_API_URL

export async function request(path, options = {}) {
  const esArchivo = typeof FormData !== 'undefined' && options.body instanceof FormData
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body && !esArchivo ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  if (!response.ok) {
    throw new Error(`El backend respondió ${response.status} en ${path}`)
  }

  if (response.status === 204) return null
  return response.json()
}
