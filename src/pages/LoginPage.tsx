import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthForm } from '../components/AuthForm'
import { useAuth } from '../hooks/useAuth'
import { validateAuthCredentials } from '../utils/validation'

export function LoginPage() {
  const { user, error, clearError, login, loginWithGoogle } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    clearError()
  }, [clearError])

  useEffect(() => {
    if (user) {
      navigate('/tasks', { replace: true })
    }
  }, [user, navigate])

  return (
    <AuthForm
      mode="login"
      title="Iniciar sesión"
      subtitle="Entrá con tu correo y contraseña para ver tus tareas."
      submitLabel="Ingresar"
      submittingLabel="Ingresando..."
      footerText="¿Todavía no tenés cuenta?"
      footerLinkText="Registrate acá"
      footerLinkTo="/register"
      serverError={error}
      onClearError={clearError}
      onValidate={(email, password) => validateAuthCredentials(email, password)}
      onSubmit={async (email, password) => {
        await login({ email, password })
        navigate('/tasks', { replace: true })
      }}
      onGoogleLogin={async () => {
        await loginWithGoogle()
        navigate('/tasks', { replace: true })
      }}
    />
  )
}
