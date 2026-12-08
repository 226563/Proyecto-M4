import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

/**
 * Evita mostrar Login o Registro si el usuario ya tiene una sesión activa,
 * y espera a que termine la carga inicial para no provocar parpadeos.
 */
export function PublicRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <main className="page-centered">
        <p>Cargando sesión...</p>
      </main>
    )
  }

  if (user) {
    return <Navigate to="/tasks" replace />
  }

  return <Outlet />
}
