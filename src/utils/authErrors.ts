const AUTH_ERROR_MESSAGES: Record<string, string> = {
  'auth/email-already-in-use': 'Ya existe una cuenta registrada con ese correo electrónico.',
  'auth/invalid-email': 'El correo electrónico ingresado no es válido.',
  'auth/weak-password': 'La contraseña es muy débil. Debe tener al menos 6 caracteres.',
  'auth/user-not-found': 'No existe una cuenta registrada con ese correo.',
  'auth/wrong-password': 'La contraseña ingresada es incorrecta.',
  'auth/invalid-credential': 'Correo o contraseña incorrectos. Verificá tus datos.',
  'auth/too-many-requests': 'Demasiados intentos seguidos. Esperá unos minutos antes de volver a intentar.',
  'auth/network-request-failed': 'No hay conexión a internet. Revisá tu red e intentá de nuevo.',
  'auth/user-disabled': 'Esta cuenta fue deshabilitada.',
  'auth/popup-closed-by-user': 'Se cerró la ventana de Google antes de completar el acceso.',
  'auth/popup-blocked': 'El navegador bloqueó la ventana de Google. Permití las ventanas emergentes e intentá otra vez.',
  'auth/unauthorized-domain': 'Este dominio no está autorizado para iniciar sesión con Google en Firebase.',
  'auth/account-exists-with-different-credential':
    'Ya existe una cuenta con ese email. Iniciá sesión con el método que usaste al registrarte.',
}

function getFirebaseErrorCode(error: unknown): string | null {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code: unknown }).code
    return typeof code === 'string' ? code : null
  }
  return null
}

/**
 * Convierte códigos técnicos de error de Firebase Auth en mensajes claros para el usuario.
 */
export function getAuthErrorMessage(error: unknown): string {
  const code = getFirebaseErrorCode(error)
  if (code && code in AUTH_ERROR_MESSAGES) {
    return AUTH_ERROR_MESSAGES[code]
  }
  return 'Ocurrió un error al procesar la autenticación. Intentá nuevamente.'
}
