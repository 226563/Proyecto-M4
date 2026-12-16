import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EmailVerificationCard } from '../components/EmailVerificationCard'
import { TodoForm } from '../components/TodoForm'
import { TodoList } from '../components/TodoList'
import { useAuth } from '../hooks/useAuth'
import { useTodos } from '../hooks/useTodos'
import {
  getEmailVerificationStatus,
  requestEmailVerification,
  type EmailVerificationStatus,
} from '../services/emailVerificationService'
import { sendTaskSummary } from '../services/summaryEmailService'

export function TasksPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isSendingSummary, setIsSendingSummary] = useState(false)
  const [summaryMessage, setSummaryMessage] = useState<string | null>(null)
  const [summaryError, setSummaryError] = useState<string | null>(null)
  const [emailVerificationStatus, setEmailVerificationStatus] =
    useState<EmailVerificationStatus | 'loading' | 'sending' | 'error'>('loading')
  const [emailVerificationError, setEmailVerificationError] = useState<string | null>(null)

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

  const refreshEmailVerificationStatus = useCallback(async () => {
    try {
      const result = await getEmailVerificationStatus()
      setEmailVerificationStatus(result.status)
      setEmailVerificationError(null)
    } catch (error) {
      setEmailVerificationError(
        error instanceof Error ? error.message : 'No se pudo consultar la verificación.',
      )
      setEmailVerificationStatus((currentStatus) =>
        currentStatus === 'loading' ? 'error' : currentStatus,
      )
    }
  }, [])

  useEffect(() => {
    let isActive = true

    getEmailVerificationStatus()
      .then((result) => {
        if (!isActive) return
        setEmailVerificationStatus(result.status)
        setEmailVerificationError(null)
      })
      .catch((error: unknown) => {
        if (!isActive) return
        setEmailVerificationError(
          error instanceof Error ? error.message : 'No se pudo consultar la verificación.',
        )
        setEmailVerificationStatus('error')
      })

    return () => {
      isActive = false
    }
  }, [])

  useEffect(() => {
    if (emailVerificationStatus !== 'pending') return

    const intervalId = window.setInterval(() => {
      void refreshEmailVerificationStatus()
    }, 15000)

    return () => window.clearInterval(intervalId)
  }, [emailVerificationStatus, refreshEmailVerificationStatus])

  const handleVerifyEmail = async () => {
    setEmailVerificationStatus('sending')
    setEmailVerificationError(null)

    try {
      const result = await requestEmailVerification()
      setEmailVerificationStatus(result.status)
    } catch (error) {
      setEmailVerificationStatus('error')
      setEmailVerificationError(
        error instanceof Error ? error.message : 'No se pudo iniciar la verificación.',
      )
    }
  }

  return (
    <main className="page-container">
      <header className="topbar">
        <div className="topbar-brand">
          <svg
            className="notebook-icon"
            viewBox="0 0 48 48"
            aria-hidden="true"
            focusable="false"
          >
            <rect className="notebook-page" x="8" y="5" width="31" height="38" rx="5" />
            <path
              className="notebook-cover"
              d="M8 11a6 6 0 0 1 6-6h23a5 5 0 0 1 5 5v31a2 2 0 0 1-2 2H14a6 6 0 0 1-6-6z"
            />
            <path className="notebook-binding" d="M15 5v38" />
            <circle className="notebook-ring" cx="15" cy="14" r="1.7" />
            <circle className="notebook-ring" cx="15" cy="24" r="1.7" />
            <circle className="notebook-ring" cx="15" cy="34" r="1.7" />
            <path className="notebook-line notebook-line-one" d="M21 16h15" />
            <path className="notebook-line notebook-line-two" d="M21 24h13" />
            <path className="notebook-line notebook-line-three" d="M21 32h10" />
            <g className="notebook-pencil">
              <path
                d="m33 35 9-11 3 2-9 11-4 2z"
                fill="#e99a68"
                stroke="#542b3b"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
              <path
                d="m42 24 1-1 3 2-1 1z"
                fill="#f2bfd0"
                stroke="#542b3b"
                strokeWidth="1"
              />
              <path
                d="m32 39 4-2-3-2z"
                fill="#f2e8d8"
                stroke="#542b3b"
                strokeWidth="1"
              />
            </g>
            <path className="notebook-spark" d="m38 9 1.2 2.4L42 12.5l-2.8 1.1L38 16l-1.2-2.4-2.8-1.1 2.8-1.1z" />
          </svg>
          <h1>Mis tareas</h1>
        </div>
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

        <EmailVerificationCard
          email={user?.email ?? null}
          status={emailVerificationStatus}
          error={emailVerificationError}
          onVerify={handleVerifyEmail}
        />
      </div>
    </main>
  )
}
