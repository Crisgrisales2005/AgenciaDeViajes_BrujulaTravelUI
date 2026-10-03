const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  if (!response.ok) {
    throw new Error(`El backend respondió ${response.status} en ${path}`)
  }

  if (response.status === 204) return null
  return response.json()
}
