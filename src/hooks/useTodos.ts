import { useCallback, useEffect, useState } from 'react'

import {
  createTodo,
  deleteTodo,
  subscribeToTodos,
  toggleTodo,
  updateTodo,
} from '../services/todoService'
import type { CreateTodoInput, Todo, UpdateTodoInput } from '../types/todo'

interface UseTodosReturn {
  todos: Todo[]
  loading: boolean
  error: string | null
  clearError: () => void
  addTodo: (input: CreateTodoInput) => Promise<void>
  editTodo: (todoId: string, input: UpdateTodoInput) => Promise<void>
  removeTodo: (todoId: string) => Promise<void>
  changeTodoStatus: (todoId: string, completed: boolean) => Promise<void>
}

/**
 * Hook que mantiene sincronizadas en tiempo real las tareas del usuario conectado.
 */
export function useTodos(userId: string): UseTodosReturn {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = subscribeToTodos(
      userId,
      (userTodos) => {
        setTodos(userTodos)
        setError(null)
        setLoadedUserId(userId)
      },
      () => {
        setError('No se pudieron cargar tus tareas. Verificá tu conexión o permisos.')
        setLoadedUserId(userId)
      },
    )

    // Cancelamos la escucha al cerrar la pantalla para evitar fugas de memoria.
    return () => unsubscribe()
  }, [userId])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const runAction = useCallback(async (action: () => Promise<void>, fallbackMessage: string) => {
    setError(null)
    try {
      await action()
    } catch {
      setError(fallbackMessage)
      throw new Error(fallbackMessage)
    }
  }, [])

  const addTodo = useCallback(
    async (input: CreateTodoInput) => {
      await runAction(
        () => createTodo(userId, input),
        'No se pudo crear la tarea. Intentá nuevamente.',
      )
    },
    [runAction, userId],
  )

  const editTodo = useCallback(
    async (todoId: string, input: UpdateTodoInput) => {
      await runAction(
        () => updateTodo(todoId, input),
        'No se pudo actualizar la tarea.',
      )
    },
    [runAction],
  )

  const removeTodo = useCallback(
    async (todoId: string) => {
      await runAction(
        () => deleteTodo(todoId),
        'No se pudo eliminar la tarea.',
      )
    },
    [runAction],
  )

  const changeTodoStatus = useCallback(
    async (todoId: string, completed: boolean) => {
      await runAction(
        () => toggleTodo(todoId, completed),
        'No se pudo modificar el estado de la tarea.',
      )
    },
    [runAction],
  )

  return {
    todos,
    loading: loadedUserId !== userId,
    error,
    clearError,
    addTodo,
    editTodo,
    removeTodo,
    changeTodoStatus,
  }
}
