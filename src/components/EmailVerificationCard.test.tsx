import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EmailVerificationCard } from './EmailVerificationCard'

describe('tarjeta visual de verificación de correo', () => {
  it('permite pedir la verificación cuando aún no se inició', () => {
    render(
      <EmailVerificationCard
        email="persona@example.com"
        status="not-started"
        error={null}
        onVerify={() => {}}
      />,
    )

    expect(screen.getByText('persona@example.com')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Verificar correo' })).toBeEnabled()
  })

  it('mantiene bloqueado el botón mientras se espera la confirmación de AWS', () => {
    render(
      <EmailVerificationCard
        email="persona@example.com"
        status="pending"
        error={null}
        onVerify={() => {}}
      />,
    )

    expect(screen.getByRole('button', { name: 'Revisá tu correo' })).toBeDisabled()
    expect(screen.getByText('Pendiente')).toBeInTheDocument()
  })

  it('muestra el estado validado después de la confirmación', () => {
    render(
      <EmailVerificationCard
        email="persona@example.com"
        status="verified"
        error={null}
        onVerify={() => {}}
      />,
    )

    expect(screen.getByRole('button', { name: 'Validado' })).toBeDisabled()
    expect(screen.getByText('AWS confirmó tu dirección. Ya podés recibir el resumen mientras la cuenta siga en Sandbox.')).toBeInTheDocument()
  })
})
