import {
  VerifyEmailIdentityCommand,
} from '@aws-sdk/client-ses'
import { getAuth } from 'firebase-admin/auth'
import { getFirebaseAdminApp } from '../api-lib/firebaseAdmin.js'
import { getSesEmailVerificationStatus } from '../api-lib/emailVerification.js'
import { createSesClient } from '../api-lib/ses.js'

interface ApiRequest {
  method?: string
  headers: {
    authorization?: string | string[]
  }
}

interface ApiResponse {
  status(code: number): ApiResponse
  json(body: {
    status?: 'not-started' | 'pending' | 'verified'
    message?: string
    error?: string
  }): void
}

function getBearerToken(request: ApiRequest): string {
  const authorization = request.headers.authorization
  return typeof authorization === 'string' && authorization.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length)
    : ''
}

export default async function emailVerification(
  request: ApiRequest,
  response: ApiResponse,
): Promise<void> {
  if (request.method !== 'GET' && request.method !== 'POST') {
    response.status(405).json({ error: 'Método no permitido.' })
    return
  }

  const token = getBearerToken(request)
  if (!token) {
    response.status(401).json({ error: 'Iniciá sesión para verificar tu correo.' })
    return
  }

  let firebaseApp
  try {
    firebaseApp = getFirebaseAdminApp()
  } catch (error) {
    console.error('No se pudo iniciar Firebase Admin.', error)
    response.status(500).json({ error: 'No se pudo preparar la verificación.' })
    return
  }

  let email: string | null
  try {
    const auth = getAuth(firebaseApp)
    const decodedToken = await auth.verifyIdToken(token, true)
    const user = await auth.getUser(decodedToken.uid)
    email = user.email ?? null
  } catch (error) {
    console.error('No se pudo verificar la sesión para validar el correo.', error)
    response.status(401).json({ error: 'Tu sesión no es válida. Volvé a iniciar sesión.' })
    return
  }

  if (!email) {
    response.status(400).json({ error: 'Tu cuenta no tiene un email asociado.' })
    return
  }

  let sesClient
  try {
    sesClient = createSesClient()
  } catch (error) {
    console.error('No se pudo preparar AWS SES para la verificación.', error)
    response.status(500).json({ error: 'La verificación de email no está configurada.' })
    return
  }

  try {
    const status = await getSesEmailVerificationStatus(sesClient, email)
    if (request.method === 'GET') {
      response.status(200).json({ status })
      return
    }

    if (status === 'verified') {
      response.status(200).json({
        status,
        message: 'Tu correo ya está validado.',
      })
      return
    }

    if (status === 'pending') {
      response.status(200).json({
        status,
        message: 'Ya enviamos el enlace. Revisá tu correo para confirmar.',
      })
      return
    }

    await sesClient.send(new VerifyEmailIdentityCommand({ EmailAddress: email }))
    response.status(202).json({
      status: 'pending',
      message: 'AWS envió un enlace de confirmación. Revisá tu correo.',
    })
  } catch (error) {
    console.error('AWS SES no pudo consultar o iniciar la verificación.', error)
    response.status(502).json({
      error: 'No se pudo contactar AWS para verificar el correo. Intentá nuevamente.',
    })
  }
}
