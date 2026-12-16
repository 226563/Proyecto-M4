import { getCurrentUserIdToken } from './authService'

export type EmailVerificationStatus = 'not-started' | 'pending' | 'verified'

export interface EmailVerificationResult {
  status: EmailVerificationStatus
  message?: string
}

function isEmailVerificationStatus(value: unknown): value is EmailVerificationStatus {
  return value === 'not-started' || value === 'pending' || value === 'verified'
}

async function callEmailVerificationApi(method: 'GET' | 'POST'): Promise<EmailVerificationResult> {
  const token = await getCurrentUserIdToken()
  const response = await fetch('/api/email-verification', {
    method,
    headers: { Authorization: `Bearer ${token}` },
  })

  let responseBody: unknown
  try {
    responseBody = await response.json()
  } catch {
    throw new Error('AWS devolvió una respuesta que no se pudo leer. Intentá nuevamente.')
  }

  if (!response.ok) {
    const message =
      typeof responseBody === 'object' &&
      responseBody !== null &&
      'error' in responseBody &&
      typeof responseBody.error === 'string'
        ? responseBody.error
        : 'No se pudo verificar el correo. Intentá nuevamente.'
    throw new Error(message)
  }

  if (
    typeof responseBody !== 'object' ||
    responseBody === null ||
    !('status' in responseBody) ||
    !isEmailVerificationStatus(responseBody.status)
  ) {
    throw new Error('La respuesta de verificación no tiene un estado válido.')
  }

  return {
    status: responseBody.status,
    message:
      'message' in responseBody && typeof responseBody.message === 'string'
        ? responseBody.message
        : undefined,
  }
}

export function getEmailVerificationStatus(): Promise<EmailVerificationResult> {
  return callEmailVerificationApi('GET')
}

export function requestEmailVerification(): Promise<EmailVerificationResult> {
  return callEmailVerificationApi('POST')
}
