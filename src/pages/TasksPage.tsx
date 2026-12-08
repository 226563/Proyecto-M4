import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export function TasksPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <main className="page-container">
      <header className="topbar">
        <h1>Mis Tareas</h1>
        <div className="topbar-user">
          <span>{user?.email ?? 'Sin sesión iniciada'}</span>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? 'Saliendo...' : 'Cerrar sesión'}
          </button>
        </div>
      </header>

      <section className="card">
        <div className="alert-success">
          Sesión activa correctamente. En las próximas etapas vamos a proteger esta ruta y a construir
          aquí la lista de tareas en tiempo real.
        </div>
      </section>
    </main>
  )
}
