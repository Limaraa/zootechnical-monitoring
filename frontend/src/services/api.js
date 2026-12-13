export const API_URL = 'http://127.0.0.1:8000/api/'

export function getList(data) {
  return Array.isArray(data) ? data : data.results || []
}

export function getErrorMessage(data, fallback) {
  if (!data || typeof data !== 'object') return fallback

  return Object.entries(data)
    .map(([field, errors]) => {
      const description = Array.isArray(errors)
        ? errors.join(' ')
        : String(errors)

      return `${field}: ${description}`
    })
    .join('\n') || fallback
}
