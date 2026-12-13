import { getCurrentUserIdToken } from './authService'

export async function sendTaskSummary(): Promise<string> {
  const token = await getCurrentUserIdToken()
  const response = await fetch('/api/send-summary', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const responseBody: unknown = await response.json()

  if (!response.ok) {
    const message =
      typeof responseBody === 'object' &&
      responseBody !== null &&
      'error' in responseBody &&
      typeof responseBody.error === 'string'
        ? responseBody.error
        : 'No se pudo enviar el resumen. Intentá nuevamente.'
    throw new Error(message)
  }

  return typeof responseBody === 'object' &&
    responseBody !== null &&
    'message' in responseBody &&
    typeof responseBody.message === 'string'
    ? responseBody.message
    : 'El resumen se envió a tu email.'
}
