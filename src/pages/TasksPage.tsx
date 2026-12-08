import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TodoForm } from '../components/TodoForm'
import { TodoList } from '../components/TodoList'
import { useAuth } from '../hooks/useAuth'
import { useTodos } from '../hooks/useTodos'

export function TasksPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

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

  return (
    <main className="page-container">
      <header className="topbar">
        <h1>Mis Tareas</h1>
        <div className="topbar-user">
          <span>{user?.email}</span>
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
