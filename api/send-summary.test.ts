// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
  const getSnapshotMock = vi.fn()
  const whereMock = vi.fn(() => ({ get: getSnapshotMock }))
  const collectionMock = vi.fn(() => ({ where: whereMock }))

  return {
    sendEmailMock: vi.fn(),
    getVerificationMock: vi.fn(),
    authMock: {
      verifyIdToken: vi.fn(),
      getUser: vi.fn(),
    },
    getSnapshotMock,
    whereMock,
    collectionMock,
  }
})

vi.mock('@aws-sdk/client-ses', () => ({
  SESClient: class {
    send(command: unknown) {
      if (command instanceof GetIdentityVerificationAttributesCommand) {
        return mocks.getVerificationMock(command)
      }
      return mocks.sendEmailMock(command)
    }
  },
  SendEmailCommand: class {
    input: unknown

    constructor(input: unknown) {
      this.input = input
    }
  },
  GetIdentityVerificationAttributesCommand: class {
    input: unknown

    constructor(input: unknown) {
      this.input = input
    }
  },
}))

vi.mock('firebase-admin/app', () => ({
  cert: vi.fn(),
  getApps: vi.fn(() => [{ name: 'email-summary' }]),
  initializeApp: vi.fn(),
}))

vi.mock('firebase-admin/auth', () => ({
  getAuth: vi.fn(() => mocks.authMock),
}))

vi.mock('firebase-admin/firestore', () => ({
  getFirestore: vi.fn(() => ({ collection: mocks.collectionMock })),
}))

import { GetIdentityVerificationAttributesCommand } from '@aws-sdk/client-ses'
import sendSummary from './send-summary.js'

function createResponse() {
  const response = {
    status: vi.fn(),
    json: vi.fn(),
  }
  response.status.mockReturnValue(response)
  return response
}

describe('función de resumen por email', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
  })

  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('AWS_REGION', 'us-east-1')
    vi.stubEnv('AWS_ACCESS_KEY_ID', 'test-access-key')
    vi.stubEnv('AWS_SECRET_ACCESS_KEY', 'test-secret-key')
    vi.stubEnv('AWS_SES_FROM_EMAIL', 'tareas@example.com')

    mocks.authMock.verifyIdToken.mockResolvedValue({ uid: 'user-123' })
    mocks.authMock.getUser.mockResolvedValue({ email: 'persona@example.com' })
    mocks.getVerificationMock.mockResolvedValue({
      VerificationAttributes: {
        'persona@example.com': { VerificationStatus: 'Success' },
      },
    })
    mocks.getSnapshotMock.mockResolvedValue({
      docs: [
        { data: () => ({ title: '  Comprar   leche ', completed: true }) },
        { data: () => ({ title: 'Leer', completed: false }) },
      ],
    })
    mocks.sendEmailMock.mockResolvedValue({})
  })

  it('rechaza métodos distintos de POST sin consultar servicios externos', async () => {
    const response = createResponse()

    await sendSummary({ method: 'GET', headers: {} }, response)

    expect(response.status).toHaveBeenCalledWith(405)
    expect(response.json).toHaveBeenCalledWith({ error: 'Método no permitido.' })
    expect(mocks.authMock.verifyIdToken).not.toHaveBeenCalled()
    expect(mocks.sendEmailMock).not.toHaveBeenCalled()
  })

  it('rechaza solicitudes sin una sesión autenticada', async () => {
    const response = createResponse()

    await sendSummary({ method: 'POST', headers: {} }, response)

    expect(response.status).toHaveBeenCalledWith(401)
    expect(mocks.authMock.verifyIdToken).not.toHaveBeenCalled()
    expect(mocks.sendEmailMock).not.toHaveBeenCalled()
  })

  it('rechaza tokens inválidos sin consultar tareas ni enviar emails', async () => {
    const response = createResponse()
    mocks.authMock.verifyIdToken.mockRejectedValue(new Error('Invalid token'))
    vi.spyOn(console, 'error').mockImplementation(() => {})

    await sendSummary(
      { method: 'POST', headers: { authorization: 'Bearer invalid-token' } },
      response,
    )

    expect(response.status).toHaveBeenCalledWith(401)
    expect(mocks.collectionMock).not.toHaveBeenCalled()
    expect(mocks.sendEmailMock).not.toHaveBeenCalled()
  })

  it('no envía el resumen a un correo que aún no está verificado en SES', async () => {
    const response = createResponse()
    mocks.getVerificationMock.mockResolvedValue({
      VerificationAttributes: {
        'persona@example.com': { VerificationStatus: 'Pending' },
      },
    })

    await sendSummary(
      { method: 'POST', headers: { authorization: 'Bearer valid-token' } },
      response,
    )

    expect(response.status).toHaveBeenCalledWith(403)
    expect(response.json).toHaveBeenCalledWith({
      error: 'Verificá tu correo antes de pedir el resumen. Revisá el enlace enviado por AWS.',
    })
    expect(mocks.getSnapshotMock).not.toHaveBeenCalled()
    expect(mocks.sendEmailMock).not.toHaveBeenCalled()
  })

  it('envía a la persona autenticada solo el resumen de sus tareas', async () => {
    const response = createResponse()

    await sendSummary(
      { method: 'POST', headers: { authorization: 'Bearer valid-token' } },
      response,
    )

    expect(mocks.authMock.verifyIdToken).toHaveBeenCalledWith('valid-token', true)
    expect(mocks.authMock.getUser).toHaveBeenCalledWith('user-123')
    expect(mocks.whereMock).toHaveBeenCalledWith('userId', '==', 'user-123')

    const [emailCommand] = mocks.sendEmailMock.mock.calls[0]
    expect(emailCommand).toEqual(
      expect.objectContaining({
        input: expect.objectContaining({
          Destination: { ToAddresses: ['persona@example.com'] },
          Message: expect.objectContaining({
            Body: {
              Text: expect.objectContaining({
                Data: expect.stringContaining(
                  'Total: 2\nCompletadas: 1\nPendientes: 1',
                ),
              }),
              Html: expect.objectContaining({
                Data: expect.stringContaining('Resumen de tus tareas'),
              }),
            },
          }),
        }),
      }),
    )
    expect(response.status).toHaveBeenCalledWith(200)
    expect(response.json).toHaveBeenCalledWith({
      message: 'El resumen se envió a tu email.',
    })
  })
})
