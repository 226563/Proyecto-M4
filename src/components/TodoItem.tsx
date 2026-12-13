import { useState, type FormEvent } from 'react'
import type { Todo, UpdateTodoInput } from '../types/todo'
import { validateTodoTitle } from '../utils/validation'

interface TodoItemProps {
  todo: Todo
  onToggle: (todoId: string, completed: boolean) => Promise<void>
  onEdit: (todoId: string, input: UpdateTodoInput) => Promise<void>
  onDelete: (todoId: string) => Promise<void>
}

/**
 * Muestra una tarea individual y permite completarla, editarla o eliminarla.
 */
export function TodoItem({ todo, onToggle, onEdit, onDelete }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(todo.title)
  const [editDescription, setEditDescription] = useState(todo.description)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)

  const handleStartEdit = () => {
    setEditTitle(todo.title)
    setEditDescription(todo.description)
    setValidationError(null)
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    setValidationError(null)
    setIsEditing(false)
  }

  const handleSaveEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const titleError = validateTodoTitle(editTitle)
    if (titleError) {
      setValidationError(titleError)
      return
    }

    setValidationError(null)
    setIsBusy(true)
    try {
      await onEdit(todo.id, { title: editTitle, description: editDescription })
      setIsEditing(false)
    } catch {
      // El error general se muestra arriba desde useTodos.
    } finally {
      setIsBusy(false)
    }
  }

  const handleToggle = async () => {
    setIsBusy(true)
    try {
      await onToggle(todo.id, !todo.completed)
    } catch {
      // El error general se muestra arriba desde useTodos.
    } finally {
      setIsBusy(false)
    }
  }

  const handleDelete = async () => {
    setIsBusy(true)
    try {
      await onDelete(todo.id)
    } catch {
      // El error general se muestra arriba desde useTodos.
    } finally {
      setIsBusy(false)
    }
  }

  if (isEditing) {
    return (
      <li className="todo-item">
        <form className="form-stack" onSubmit={handleSaveEdit} noValidate>
          {validationError && (
            <div className="alert-error" role="alert">
              {validationError}
            </div>
          )}

          <div className="field">
            <label htmlFor={`edit-title-${todo.id}`}>Título</label>
            <input
              id={`edit-title-${todo.id}`}
              type="text"
              autoComplete="off"
              value={editTitle}
              onChange={(event) => {
                if (validationError) setValidationError(null)
                setEditTitle(event.target.value)
              }}
              disabled={isBusy}
              required
            />
          </div>

          <div className="field">
            <label htmlFor={`edit-desc-${todo.id}`}>Descripción</label>
            <textarea
              id={`edit-desc-${todo.id}`}
              rows={2}
              value={editDescription}
              onChange={(event) => setEditDescription(event.target.value)}
              disabled={isBusy}
            />
          </div>

          <div className="todo-actions">
            <button type="submit" className="btn btn-primary" disabled={isBusy}>
              {isBusy ? 'Guardando...' : 'Guardar'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCancelEdit}
              disabled={isBusy}
            >
              Cancelar
            </button>
          </div>
        </form>
      </li>
    )
  }

  return (
    <li className={`todo-item ${todo.completed ? 'todo-item-completed' : ''}`}>
      <div className="todo-main">
        <label className="todo-check">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={handleToggle}
            disabled={isBusy}
            aria-label={`Marcar "${todo.title}" como ${todo.completed ? 'pendiente' : 'completada'}`}
          />
          <span className="todo-title">{todo.title}</span>
        </label>

        {todo.description && <p className="todo-description">{todo.description}</p>}
      </div>

      <div className="todo-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleStartEdit}
          disabled={isBusy}
        >
          Editar
        </button>
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={handleDelete}
          disabled={isBusy}
        >
          Eliminar
        </button>
      </div>
    </li>
  )
}
