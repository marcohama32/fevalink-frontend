const rawBase = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/+$/, '')
export const API_BASE_URL = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`

/**
 * Performs an HTTP request against the backend API with automatic JSON & JWT handling.
 */
export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('fevalink_token')
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  })

  if (response.status === 204) {
    return null
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const err = new Error(data.error || `Erro na requisição (${response.status})`)
    err.status = response.status
    err.data = data
    throw err
  }

  return data
}

