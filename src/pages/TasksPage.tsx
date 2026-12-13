import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TodoForm } from '../components/TodoForm'
import { TodoList } from '../components/TodoList'
import { useAuth } from '../hooks/useAuth'
import { useTodos } from '../hooks/useTodos'
import { sendTaskSummary } from '../services/summaryEmailService'

export function TasksPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isSendingSummary, setIsSendingSummary] = useState(false)
  const [summaryMessage, setSummaryMessage] = useState<string | null>(null)
  const [summaryError, setSummaryError] = useState<string | null>(null)

  // TasksPage vive dentro de ProtectedRoute, por lo que user siempre existe acá.
  const { todos, loading, error, clearError, addTodo, editTodo, removeTodo, changeTodoStatus } =
    useTodos(user?.uid ?? '')

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } finally {
      setIsLoggingOut(false)
    }
  }

  const handleSendSummary = async () => {
    setIsSendingSummary(true)
    setSummaryMessage(null)
    setSummaryError(null)

    try {
      setSummaryMessage(await sendTaskSummary())
    } catch (error) {
      setSummaryError(
        error instanceof Error ? error.message : 'No se pudo enviar el resumen. Intentá nuevamente.',
      )
    } finally {
      setIsSendingSummary(false)
    }
  }

  return (
    <main className="page-container">
      <header className="topbar">
        <h1>Mis Tareas</h1>
        <div className="topbar-user">
          <span>{user?.email}</span>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleSendSummary}
            disabled={isSendingSummary}
          >
            {isSendingSummary ? 'Enviando...' : 'Enviar resumen por email'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? 'Saliendo...' : 'Cerrar sesión'}
          </button>
        </div>
      </header>

      <div className="tasks-layout">
        {summaryError && (
          <div className="alert-error" role="alert">
            {summaryError}
          </div>
        )}
        {summaryMessage && (
          <div className="alert-success" role="status">
            {summaryMessage}
          </div>
        )}

        {error && (
          <div className="alert-error alert-dismissible" role="alert">
            <span>{error}</span>
            <button type="button" className="btn-link" onClick={clearError}>
              Ocultar
            </button>
          </div>
        )}

        <TodoForm onAddTodo={addTodo} />

        <TodoList
          todos={todos}
          loading={loading}
          onToggle={changeTodoStatus}
          onEdit={editTodo}
          onDelete={removeTodo}
        />
      </div>
    </main>
  )
}
