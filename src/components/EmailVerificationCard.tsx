interface EmailVerificationCardProps {
  email: string | null
}

export function EmailVerificationCard({ email }: EmailVerificationCardProps) {
  return (
    <section className="card email-verification-card" aria-labelledby="email-verification-title">
      <div className="email-verification-content">
        <h2 id="email-verification-title" className="section-title">
          Verificar correo
        </h2>
        <p className="muted-text">
          Confirmá tu dirección para recibir el resumen mientras AWS SES esté en modo de pruebas.
        </p>
        <div className="email-verification-details">
          <span>{email ?? 'No hay un correo asociado a esta cuenta.'}</span>
          <span className="email-verification-status">No configurado</span>
        </div>
      </div>
      <button
        type="button"
        className="btn btn-secondary email-verification-button"
        disabled
        title="La verificación todavía no está conectada a AWS."
      >
        Verificar correo
      </button>
      <p className="email-verification-note">
        Esta sección es visual por ahora; todavía no envía correos de confirmación.
      </p>
    </section>
  )
}
