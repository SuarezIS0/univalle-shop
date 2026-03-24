/**
 * En desarrollo, rutas relativas `/api` pasan por el proxy de Vite → localhost:3000.
 * Así se evita CORS y "Failed to fetch" al usar localhost vs 127.0.0.1 u otro puerto.
 * Para build sin proxy, define VITE_API_URL en .env (ej. http://localhost:3000/api).
 */
export const API_BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') ?? '/api'

export async function apiJson<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  })
  const text = await res.text()
  const data = text ? (JSON.parse(text) as unknown) : null
  if (!res.ok) {
    const msg =
      typeof data === 'object' &&
      data !== null &&
      'message' in data &&
      typeof (data as { message: unknown }).message === 'string'
        ? (data as { message: string }).message
        : `Error ${res.status}`
    throw new Error(msg)
  }
  return data as T
}
