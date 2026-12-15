import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  loginWithEmail,
  loginWithGoogle as loginWithGoogleService,
  logoutUser,
  registerWithEmail,
  subscribeToAuthChanges,
} from '../../services/authService'

import type { AuthCredentials, AuthUser } from '../../types/auth'
import { getAuthErrorMessage } from '../../utils/authErrors'
import { AuthContext } from './authContextObject'

interface AuthProviderProps {
  children: ReactNode
}

/**
 * Provee el estado de sesión del usuario a toda la aplicación.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((authenticatedUser) => {
      setUser(authenticatedUser)
      setLoading(false)
    })

    // Cancelamos la suscripción si el componente se desmonta para evitar fugas de memoria.
    return () => unsubscribe()
  }, [])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const runAuthAction = useCallback(async (action: () => Promise<unknown>) => {
    setError(null)
    try {
      await action()
    } catch (err) {
      setError(getAuthErrorMessage(err))
      throw err
    }
  }, [])

  const register = useCallback(
    async (credentials: AuthCredentials) => {
      await runAuthAction(() => registerWithEmail(credentials))
    },
    [runAuthAction],
  )

  const login = useCallback(
    async (credentials: AuthCredentials) => {
      await runAuthAction(() => loginWithEmail(credentials))
    },
    [runAuthAction],
  )

  const loginWithGoogle = useCallback(async () => {
    await runAuthAction(() => loginWithGoogleService())
  }, [runAuthAction])

  const logout = useCallback(async () => {
    await runAuthAction(() => logoutUser())
  }, [runAuthAction])

  return (
    <AuthContext.Provider value={{ user, loading, error, clearError, register, login, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
