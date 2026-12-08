import { Navigate, Outlet } from 'react-router-dom'

import { useAuth } from '../hooks/useAuth'

export function ProtectedRoute() {
    const { user, loading } = useAuth()

    if (loading) {
        return (
            <main className="page-centered">
                <p>Cargando sesión...</p>
            </main>
        )
    }

    if (!user) {
        return <Navigate to="/login" replace />
    }

    return <Outlet />
}