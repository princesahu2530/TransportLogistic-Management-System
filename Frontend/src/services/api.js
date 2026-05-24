const API_BASE = import.meta.env.VITE_API_URL || '/api'
const STORAGE_KEY = 'logisticspro_session'

export const getStoredSession = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!raw?.token) return null
    return { token: raw.token, user: raw.user }
  } catch {
    return null
  }
}

export const saveSession = (session) => {
  const normalized = { token: session.token, user: session.user }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized))
}

export const clearSession = () => localStorage.removeItem(STORAGE_KEY)

export const apiRequest = async (path, options = {}) => {
  const { auth = true, ...fetchOptions } = options
  const session = auth ? getStoredSession() : null
  const headers = {
    'Content-Type': 'application/json',
    ...fetchOptions.headers,
  }

  if (session?.token) headers.Authorization = `Bearer ${session.token}`

  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...fetchOptions,
      headers,
    })
  } catch {
    throw new Error('Cannot reach the server. Start the backend with: npm run dev (in Backend folder)')
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong')
  }

  return data
}

export const loginRequest = async (email, password) => {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ email, password }),
  })
  return { token: data.token, user: data.user }
}

export const queryString = (params) => {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, value)
  })
  const value = query.toString()
  return value ? `?${value}` : ''
}
