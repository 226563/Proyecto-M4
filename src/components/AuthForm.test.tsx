import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AuthForm } from './AuthForm'

describe('formulario de acceso', () => {
  it('llama a la acción de Google al pulsar el botón', async () => {
    const user = userEvent.setup()
    const onGoogleLogin = vi.fn().mockResolvedValue(undefined)

    render(
      <MemoryRouter>
        <AuthForm
          mode="login"
          title="Iniciar sesión"
          subtitle="Ingresá a tu cuenta."
          submitLabel="Ingresar"
          submittingLabel="Ingresando..."
          footerText="¿No tenés cuenta?"
          footerLinkText="Registrate"
          footerLinkTo="/register"
          serverError={null}
          onClearError={vi.fn()}
          onValidate={() => null}
          onSubmit={vi.fn().mockResolvedValue(undefined)}
          onGoogleLogin={onGoogleLogin}
        />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: 'Continuar con Google' }))

    expect(onGoogleLogin).toHaveBeenCalledOnce()
  })
})
