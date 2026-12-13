import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthForm } from '../components/AuthForm'
import { useAuth } from '../hooks/useAuth'
import { validateRegistration } from '../utils/validation'

export function RegisterPage() {
  const { user, error, clearError, register, loginWithGoogle } = useAuth()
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
      mode="register"
      title="Crear cuenta"
      subtitle="Registrate para guardar y organizar tus tareas en la nube."
      submitLabel="Crear cuenta"
      submittingLabel="Creando cuenta..."
      footerText="¿Ya tenés una cuenta?"
      footerLinkText="Iniciá sesión"
      footerLinkTo="/login"
      serverError={error}
      onClearError={clearError}
      onValidate={validateRegistration}
      onSubmit={async (email, password) => {
        await register({ email, password })
        navigate('/tasks', { replace: true })
      }}
      onGoogleLogin={async () => {
        await loginWithGoogle()
        navigate('/tasks', { replace: true })
      }}
    />
  )
}
