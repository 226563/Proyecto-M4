import { describe, expect, it } from 'vitest'
import {
  validateAuthCredentials,
  validateRegistration,
  validateTodoTitle,
} from './validation'

describe('validación de acceso y tareas', () => {
  it('acepta un correo y una contraseña válidos', () => {
    expect(validateAuthCredentials(' persona@example.com ', 'clave123')).toBeNull()
  })

  it('rechaza un correo con formato incorrecto', () => {
    expect(validateAuthCredentials('correo-inválido', 'clave123')).toBe(
      'El formato del correo electrónico no es válido.',
    )
  })

  it('rechaza contraseñas demasiado cortas', () => {
    expect(validateAuthCredentials('persona@example.com', '123')).toBe(
      'La contraseña debe tener al menos 6 caracteres.',
    )
  })

  it('avisa cuando las contraseñas de registro no coinciden', () => {
    expect(
      validateRegistration('persona@example.com', 'clave123', 'otra123'),
    ).toBe('Las contraseñas no coinciden.')
  })

  it('rechaza títulos de tareas que solo contienen espacios', () => {
    expect(validateTodoTitle('   ')).toBe('Escribí un título para la tarea.')
  })
})
