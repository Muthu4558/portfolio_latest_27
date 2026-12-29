const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export async function api(path, { method = 'GET', body, token } = {}) {
  let response
  try {
    response = await fetch(`${BASE}/api${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw Object.assign(new Error('Could not reach the server. Check your connection and try again.'), { status: 0 })
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw Object.assign(new Error(data?.message || 'The server had a problem. Try again in a minute.'), {
      status: response.status,
      fields: data?.errors ?? {},
    })
  }
  return data
}
