import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EmailVerificationCard } from './EmailVerificationCard'

describe('tarjeta visual de verificación de correo', () => {
  it('muestra la dirección y mantiene el botón desactivado mientras AWS no está conectado', () => {
    render(<EmailVerificationCard email="persona@example.com" />)

    expect(screen.getByText('persona@example.com')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Verificar correo' })).toBeDisabled()
    expect(
      screen.getByText('Esta sección es visual por ahora; todavía no envía correos de confirmación.'),
    ).toBeInTheDocument()
  })
})
