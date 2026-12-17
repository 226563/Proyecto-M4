import { SendEmailCommand } from '@aws-sdk/client-ses'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
import { getFirebaseAdminApp } from '../api-lib/firebaseAdmin.js'
import { getSesEmailVerificationStatus } from '../api-lib/emailVerification.js'
import { createSesClient } from '../api-lib/ses.js'
import { createSummaryEmailHtml } from '../api-lib/summaryEmailTemplate.js'

interface ApiRequest {
  method?: string
  headers: {
    authorization?: string | string[]
  }
}

interface ApiResponse {
  status(code: number): ApiResponse
  json(body: { error?: string; message?: string }): void
}

export default async function sendSummary(
  request: ApiRequest,
  response: ApiResponse,
): Promise<void> {
  if (request.method !== 'POST') {
    response.status(405).json({ error: 'Método no permitido.' })
    return
  }

  const authorization = request.headers.authorization
  const token =
    typeof authorization === 'string' && authorization.startsWith('Bearer ')
      ? authorization.slice('Bearer '.length)
      : ''

  if (!token) {
    response.status(401).json({ error: 'Iniciá sesión para enviar el resumen.' })
    return
  }

  const senderEmail = process.env.AWS_SES_FROM_EMAIL

  if (!senderEmail) {
    console.error('Falta configurar una o más variables de AWS SES.')
    response.status(500).json({ error: 'El envío de email no está configurado.' })
    return
  }

  let firebaseApp
  try {
    firebaseApp = getFirebaseAdminApp()
  } catch (error) {
    console.error('No se pudo iniciar Firebase Admin.', error)
    response.status(500).json({ error: 'No se pudo preparar el envío del resumen.' })
    return
  }

  let userId: string
  try {
    const decodedToken = await getAuth(firebaseApp).verifyIdToken(token, true)
    userId = decodedToken.uid
  } catch (error) {
    console.error('No se pudo verificar la sesión para enviar el resumen.', error)
    response.status(401).json({ error: 'Tu sesión no es válida. Volvé a iniciar sesión.' })
    return
  }

  try {
    const auth = getAuth(firebaseApp)
    const user = await auth.getUser(userId)
    if (!user.email) {
      response.status(400).json({ error: 'Tu cuenta no tiene un email asociado.' })
      return
    }

    const sesClient = createSesClient()
    const verificationStatus = await getSesEmailVerificationStatus(sesClient, user.email)
    if (verificationStatus !== 'verified') {
      response.status(403).json({
        error: 'Verificá tu correo antes de pedir el resumen. Revisá el enlace enviado por AWS.',
      })
      return
    }

    const snapshot = await getFirestore(firebaseApp)
      .collection('todos')
      .where('userId', '==', userId)
      .get()
    const todos = snapshot.docs.map((document) => {
      const data = document.data()
      return {
        title:
          typeof data.title === 'string'
            ? data.title.replace(/\s+/g, ' ').trim()
            : 'Tarea sin título',
        completed: data.completed === true,
      }
    })
    const completedCount = todos.filter((todo) => todo.completed).length
    const taskLines =
      todos.length > 0
        ? todos
            .map((todo) => `- [${todo.completed ? 'Completada' : 'Pendiente'}] ${todo.title}`)
            .join('\n')
        : 'No tenés tareas guardadas.'
    const emailBody = [
      'Este es el resumen actual de tus tareas:',
      '',
      `Total: ${todos.length}`,
      `Completadas: ${completedCount}`,
      `Pendientes: ${todos.length - completedCount}`,
      '',
      taskLines,
    ].join('\n')

    await sesClient.send(
      new SendEmailCommand({
        Source: senderEmail,
        Destination: { ToAddresses: [user.email] },
        Message: {
          Subject: { Data: 'Resumen de tus tareas', Charset: 'UTF-8' },
          Body: {
            Text: { Data: emailBody, Charset: 'UTF-8' },
            Html: {
              Data: createSummaryEmailHtml(todos),
              Charset: 'UTF-8',
            },
          },
        },
      }),
    )

    response.status(200).json({ message: 'El resumen se envió a tu email.' })
  } catch (error) {
    console.error('No se pudo consultar o enviar el resumen de tareas.', error)
    response.status(500).json({ error: 'No se pudo enviar el resumen. Intentá nuevamente.' })
  }
}
