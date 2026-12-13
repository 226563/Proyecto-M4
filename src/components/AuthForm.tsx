import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

interface AuthFormProps {
  mode: 'login' | 'register'
  title: string
  subtitle: string
  submitLabel: string
  submittingLabel: string
  footerText: string
  footerLinkText: string
  footerLinkTo: string
  serverError: string | null
  onClearError: () => void
  onValidate: (email: string, password: string, confirmPassword: string) => string | null
  onSubmit: (email: string, password: string) => Promise<void>
  onGoogleLogin: () => Promise<void>
}

/**
 * Formulario compartido para las pantallas de ingreso y registro.
 */
export function AuthForm({
  mode,
  title,
  subtitle,
  submitLabel,
  submittingLabel,
  footerText,
  footerLinkText,
  footerLinkTo,
  serverError,
  onClearError,
  onValidate,
  onSubmit,
  onGoogleLogin,
}: AuthFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false)

  const displayedError = validationError ?? serverError
  const isBusy = isSubmitting || isGoogleSubmitting

  const resetErrors = () => {
    if (validationError) setValidationError(null)
    if (serverError) onClearError()
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    resetErrors()

    const localError = onValidate(email, password, confirmPassword)
    if (localError) {
      setValidationError(localError)
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit(email, password)
    } catch {
      // El mensaje amigable ya queda guardado en serverError desde AuthContext.
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGoogleLogin = async () => {
    resetErrors()
    setIsGoogleSubmitting(true)
    try {
      await onGoogleLogin()
    } catch {
      // El mensaje amigable ya queda guardado en serverError desde AuthContext.
    } finally {
      setIsGoogleSubmitting(false)
    }
  }

  return (
    <main className="page-centered">
      <section className="card auth-card" aria-labelledby="auth-heading">
        <h1 id="auth-heading" className="auth-title">
          {title}
        </h1>
        <p className="auth-subtitle">{subtitle}</p>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          {displayedError && (
            <div className="alert-error" role="alert">
              {displayedError}
            </div>
          )}

          <div className="field">
            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(event) => {
                resetErrors()
                setEmail(event.target.value)
              }}
              disabled={isBusy}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(event) => {
                resetErrors()
                setPassword(event.target.value)
              }}
              disabled={isBusy}
              required
            />
          </div>

          {mode === 'register' && (
            <div className="field">
              <label htmlFor="confirmPassword">Repetir contraseña</label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Volvé a escribir tu contraseña"
                value={confirmPassword}
                onChange={(event) => {
                  resetErrors()
                  setConfirmPassword(event.target.value)
                }}
                disabled={isBusy}
                required
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={isBusy}>
            {isSubmitting ? submittingLabel : submitLabel}
          </button>
        </form>

        <div className="auth-divider">
          <span>o</span>
        </div>

        <button
          type="button"
          className="btn btn-google"
          onClick={handleGoogleLogin}
          disabled={isBusy}
        >
          <span className="google-mark" aria-hidden="true">G</span>
          {isGoogleSubmitting ? 'Conectando con Google...' : 'Continuar con Google'}
        </button>

        <p className="auth-footer">
          {footerText} <Link to={footerLinkTo}>{footerLinkText}</Link>
        </p>
      </section>
    </main>
  )
}
