const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 6

/**
 * Valida correo y contraseña antes de enviarlos a Firebase.
 * Devuelve un texto con el problema o null si todo está correcto.
 */
export function validateAuthCredentials(email: string, password: string): string | null {
  const trimmedEmail = email.trim()

  if (!trimmedEmail) {
    return 'Ingresá tu correo electrónico.'
  }

  if (!EMAIL_REGEX.test(trimmedEmail)) {
    return 'El formato del correo electrónico no es válido.'
  }

  if (!password) {
    return 'Ingresá tu contraseña.'
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`
  }

  return null
}

/**
 * Valida los datos del formulario de registro incluyendo confirmación de contraseña.
 */
export function validateRegistration(
  email: string,
  password: string,
  confirmPassword: string,
): string | null {
  const baseError = validateAuthCredentials(email, password)
  if (baseError) {
    return baseError
  }

  if (password !== confirmPassword) {
    return 'Las contraseñas no coinciden.'
  }

  return null
}

/**
 * Valida que el título de una tarea no esté vacío antes de guardarla.
 */
export function validateTodoTitle(title: string): string | null {
  if (!title.trim()) {
    return 'Escribí un título para la tarea.'
  }

  return null
}
