export interface AuthUser {
  uid: string
  email: string | null
  displayName: string | null
}

export interface AuthCredentials {
  email: string
  password: string
}

export interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  error: string | null
  clearError: () => void
  register: (credentials: AuthCredentials) => Promise<void>
  login: (credentials: AuthCredentials) => Promise<void>
  loginWithGoogle: () => Promise<void>
  logout: () => Promise<void>
}
