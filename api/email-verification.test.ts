// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getVerificationStatus: vi.fn(),
  startVerification: vi.fn(),
  auth: {
    verifyIdToken: vi.fn(),
    getUser: vi.fn(),
  },
}))

vi.mock('@aws-sdk/client-ses', () => ({
  SESClient: class {
    send(command: unknown) {
      if (command instanceof GetIdentityVerificationAttributesCommand) {
        return mocks.getVerificationStatus(command)
      }
      return mocks.startVerification(command)
    }
  },
  GetIdentityVerificationAttributesCommand: class {
    input: unknown

    constructor(input: unknown) {
      this.input = input
    }
  },
  VerifyEmailIdentityCommand: class {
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
  getAuth: vi.fn(() => mocks.auth),
}))

import {
  GetIdentityVerificationAttributesCommand,
  VerifyEmailIdentityCommand,
} from '@aws-sdk/client-ses'
import emailVerification from './email-verification.js'

function createResponse() {
  const response = {
    status: vi.fn(),
    json: vi.fn(),
  }
  response.status.mockReturnValue(response)
  return response
}

describe('verificación de correo con Amazon SES', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
  })

  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('AWS_REGION', 'us-east-1')
    vi.stubEnv('AWS_ACCESS_KEY_ID', 'test-access-key')
    vi.stubEnv('AWS_SECRET_ACCESS_KEY', 'test-secret-key')
    mocks.auth.verifyIdToken.mockResolvedValue({ uid: 'user-123' })
    mocks.auth.getUser.mockResolvedValue({ email: 'persona@example.com' })
    mocks.getVerificationStatus.mockResolvedValue({ VerificationAttributes: {} })
    mocks.startVerification.mockResolvedValue({})
  })

  it('rechaza solicitudes sin una sesión autenticada', async () => {
    const response = createResponse()

    await emailVerification({ method: 'POST', headers: {} }, response)

    expect(response.status).toHaveBeenCalledWith(401)
    expect(mocks.getVerificationStatus).not.toHaveBeenCalled()
    expect(mocks.startVerification).not.toHaveBeenCalled()
  })

  it('inicia la verificación solo para el correo de la cuenta autenticada', async () => {
    const response = createResponse()

    await emailVerification(
      { method: 'POST', headers: { authorization: 'Bearer valid-token' } },
      response,
    )

    expect(mocks.auth.verifyIdToken).toHaveBeenCalledWith('valid-token', true)
    expect(mocks.auth.getUser).toHaveBeenCalledWith('user-123')
    expect(mocks.startVerification).toHaveBeenCalledOnce()
    expect(mocks.startVerification.mock.calls[0][0]).toEqual(
      expect.objectContaining({
        input: { EmailAddress: 'persona@example.com' },
      }),
    )
    expect(mocks.startVerification.mock.calls[0][0]).toBeInstanceOf(
      VerifyEmailIdentityCommand,
    )
    expect(response.status).toHaveBeenCalledWith(202)
    expect(response.json).toHaveBeenCalledWith({
      status: 'pending',
      message: 'AWS envió un enlace de confirmación. Revisá tu correo.',
    })
  })

  it('no vuelve a enviar el enlace si la verificación ya está pendiente', async () => {
    const response = createResponse()
    mocks.getVerificationStatus.mockResolvedValue({
      VerificationAttributes: {
        'persona@example.com': { VerificationStatus: 'Pending' },
      },
    })

    await emailVerification(
      { method: 'POST', headers: { authorization: 'Bearer valid-token' } },
      response,
    )

    expect(response.status).toHaveBeenCalledWith(200)
    expect(response.json).toHaveBeenCalledWith({
      status: 'pending',
      message: 'Ya enviamos el enlace. Revisá tu correo para confirmar.',
    })
    expect(mocks.startVerification).not.toHaveBeenCalled()
  })

  it('devuelve validado cuando AWS confirma la dirección', async () => {
    const response = createResponse()
    mocks.getVerificationStatus.mockResolvedValue({
      VerificationAttributes: {
        'persona@example.com': { VerificationStatus: 'Success' },
      },
    })

    await emailVerification(
      { method: 'GET', headers: { authorization: 'Bearer valid-token' } },
      response,
    )

    expect(response.status).toHaveBeenCalledWith(200)
    expect(response.json).toHaveBeenCalledWith({ status: 'verified' })
    expect(mocks.startVerification).not.toHaveBeenCalled()
  })
})
