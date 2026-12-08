import { useContext } from 'react'
import { AuthContext } from '../features/auth/authContextObject'
import type { AuthContextValue } from '../types/auth'

/**
 * Hook para acceder al usuario autenticado y a las acciones de sesión desde cualquier componente.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider.')
  }
  return context
}
