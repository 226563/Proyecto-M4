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
          <svg
            className="google-mark"
            viewBox="0 0 48 48"
            aria-hidden="true"
            focusable="false"
          >
            <path
              fill="#4285F4"
              d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-2 4.7-4.3 6.1l6.9 5.3c4-3.7 6-9.1 6-15.1z"
            />
            <path
              fill="#34A853"
              d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.9-5.3c-1.8 1.2-4 1.9-6.6 1.9-5.1 0-9.4-3.4-10.9-8l-7.1 5.5C9.4 39.6 16.2 44 24 44z"
            />
            <path
              fill="#FBBC05"
              d="M13.1 27.8c-.4-1.2-.7-2.5-.7-3.8s.2-2.6.7-3.8L6 14.7C4.7 17.5 4 20.6 4 24s.7 6.5 2 9.3l7.1-5.5z"
            />
            <path
              fill="#EA4335"
              d="M24 12.4c3 0 5.7 1 7.8 3l5.9-5.9C34.1 6.3 29.5 4 24 4 16.2 4 9.4 8.4 6 14.7l7.1 5.5c1.5-4.6 5.8-7.8 10.9-7.8z"
            />
          </svg>
          {isGoogleSubmitting ? 'Conectando con Google...' : 'Continuar con Google'}
        </button>

        <p className="auth-footer">
          {footerText} <Link to={footerLinkTo}>{footerLinkText}</Link>
        </p>
      </section>
    </main>
  )
}
