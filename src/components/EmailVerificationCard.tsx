interface EmailVerificationCardProps {
  email: string | null
  status: 'loading' | 'not-started' | 'sending' | 'pending' | 'verified' | 'error'
  error: string | null
  onVerify: () => void
}

const statusLabels: Record<EmailVerificationCardProps['status'], string> = {
  loading: 'Consultando',
  'not-started': 'Sin verificar',
  sending: 'Enviando',
  pending: 'Pendiente',
  verified: 'Validado',
  error: 'Error',
}

const buttonLabels: Record<EmailVerificationCardProps['status'], string> = {
  loading: 'Consultando...',
  'not-started': 'Verificar correo',
  sending: 'Enviando enlace...',
  pending: 'Revisá tu correo',
  verified: 'Validado',
  error: 'Intentar de nuevo',
}

export function EmailVerificationCard({
  email,
  status,
  error,
  onVerify,
}: EmailVerificationCardProps) {
  const message =
    error ??
    (status === 'verified'
      ? 'AWS confirmó tu dirección. Ya podés recibir el resumen mientras la cuenta siga en Sandbox.'
      : status === 'pending'
        ? 'AWS envió un enlace. Abrilo desde tu correo para completar la verificación.'
        : status === 'sending'
          ? 'Estamos pidiendo a AWS que envíe el enlace de confirmación.'
          : status === 'loading'
            ? 'Estamos consultando el estado de tu dirección.'
            : 'Al pulsar, AWS enviará un enlace de confirmación a esta dirección.')

  return (
    <section className="card email-verification-card" aria-labelledby="email-verification-title">
      <div className="email-verification-content">
        <h2 id="email-verification-title" className="section-title">
          Verificar correo
        </h2>
        <p className="muted-text">{message}</p>
        <div className="email-verification-details">
          <span>{email ?? 'No hay un correo asociado a esta cuenta.'}</span>
          <span
            className={`email-verification-status email-verification-status-${status}`}
            aria-live="polite"
          >
            {statusLabels[status]}
          </span>
        </div>
      </div>
      <button
        type="button"
        className="btn btn-secondary email-verification-button"
        disabled={
          !email ||
          status === 'loading' ||
          status === 'sending' ||
          status === 'pending' ||
          status === 'verified'
        }
        onClick={onVerify}
      >
        {buttonLabels[status]}
      </button>
    </section>
  )
}
