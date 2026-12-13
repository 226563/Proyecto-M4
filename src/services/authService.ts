import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type Unsubscribe,
  type User,
} from 'firebase/auth'
import { auth } from './firebase'
import type { AuthCredentials, AuthUser } from '../types/auth'

function mapFirebaseUser(firebaseUser: User): AuthUser {
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName,
  }
}

/**
 * Crea una cuenta nueva en Firebase Authentication usando correo y contraseña.
 */
export async function registerWithEmail({ email, password }: AuthCredentials): Promise<AuthUser> {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)
  return mapFirebaseUser(credential.user)
}

/**
 * Inicia sesión con una cuenta existente de correo y contraseña.
 */
export async function loginWithEmail({ email, password }: AuthCredentials): Promise<AuthUser> {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
  return mapFirebaseUser(credential.user)
}

/**
 * Inicia sesión o crea una cuenta nueva usando Google.
 */
export async function loginWithGoogle(): Promise<AuthUser> {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })

  const credential = await signInWithPopup(auth, provider)
  return mapFirebaseUser(credential.user)
}

/**
 * Cierra la sesión actual del usuario en Firebase.
 */
export async function logoutUser(): Promise<void> {
  await signOut(auth)
}

/**
 * Obtiene el token de autenticación del usuario actual.
 * La función de Vercel utiliza este token para verificar la identidad del usuario.
 */
export async function getCurrentUserIdToken(): Promise<string> {
  const currentUser = auth.currentUser

  if (!currentUser) {
    throw new Error('No hay ningún usuario autenticado.')
  }

  return currentUser.getIdToken()
}

/**
 * Se suscribe a los cambios de sesión (patrón Observer).
 * Firebase avisa automáticamente al cargar la página o cuando el usuario entra o sale.
 */
export function subscribeToAuthChanges(onChange: (user: AuthUser | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, (firebaseUser) => {
    onChange(firebaseUser ? mapFirebaseUser(firebaseUser) : null)
  })
}
