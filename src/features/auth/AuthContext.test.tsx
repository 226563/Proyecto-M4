import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

const authServiceMocks = vi.hoisted(() => ({
  loginWithEmail: vi.fn(),
  loginWithGoogle: vi.fn(),
  logoutUser: vi.fn(),
  registerWithEmail: vi.fn(),
  subscribeToAuthChanges: vi.fn(() => vi.fn()),
}))

vi.mock('../../services/authService', () => authServiceMocks)

import { AuthProvider } from './AuthContext'
import { useAuth } from '../../hooks/useAuth'

function GoogleLoginButton() {
  const { loginWithGoogle } = useAuth()

  return (
    <button type="button" onClick={() => void loginWithGoogle()}>
      Iniciar con Google
    </button>
  )
}

describe('contexto de autenticación', () => {
  it('llama al servicio de Google al iniciar sesión desde el contexto', async () => {
    const user = userEvent.setup()
    authServiceMocks.loginWithGoogle.mockResolvedValue(undefined)

    render(
      <AuthProvider>
        <GoogleLoginButton />
      </AuthProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Iniciar con Google' }))

    expect(authServiceMocks.loginWithGoogle).toHaveBeenCalledOnce()
  })
})
