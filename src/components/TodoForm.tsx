import { useState, type FormEvent } from 'react'
import type { CreateTodoInput } from '../types/todo'
import { validateTodoTitle } from '../utils/validation'

interface TodoFormProps {
  onAddTodo: (input: CreateTodoInput) => Promise<void>
}

/**
 * Formulario para crear una nueva tarea con título y descripción.
 */
export function TodoForm({ onAddTodo }: TodoFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const titleError = validateTodoTitle(title)
    if (titleError) {
      setValidationError(titleError)
      return
    }

    setValidationError(null)
    setIsSubmitting(true)

    try {
      await onAddTodo({ title, description })
      setTitle('')
      setDescription('')
    } catch {
      // El error de red o permisos se muestra en la pantalla principal desde useTodos.
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="card form-stack" onSubmit={handleSubmit} noValidate>
      <h2 className="section-title">Nueva tarea</h2>

      {validationError && (
        <div className="alert-error" role="alert">
          {validationError}
        </div>
      )}

      <div className="field">
        <label htmlFor="todo-title">Título</label>
        <input
          id="todo-title"
          type="text"
          autoComplete="off"
          placeholder="Ej: Comprar ingredientes para la cena"
          value={title}
          onChange={(event) => {
            if (validationError) setValidationError(null)
            setTitle(event.target.value)
          }}
          disabled={isSubmitting}
          required
        />
      </div>

      <div className="field">
        <label htmlFor="todo-description">Descripción (opcional)</label>
        <textarea
          id="todo-description"
          rows={3}
          placeholder="Agregá detalles si los necesitás..."
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          disabled={isSubmitting}
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
        {isSubmitting ? 'Guardando...' : 'Agregar tarea'}
      </button>
    </form>
  )
}
