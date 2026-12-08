import type { Todo, UpdateTodoInput } from '../types/todo'
import { TodoItem } from './TodoItem'

interface TodoListProps {
  todos: Todo[]
  loading: boolean
  onToggle: (todoId: string, completed: boolean) => Promise<void>
  onEdit: (todoId: string, input: UpdateTodoInput) => Promise<void>
  onDelete: (todoId: string) => Promise<void>
}

/**
 * Muestra el listado de tareas del usuario o un mensaje claro si está cargando o vacío.
 */
export function TodoList({ todos, loading, onToggle, onEdit, onDelete }: TodoListProps) {
  if (loading) {
    return (
      <section className="card">
        <p className="muted-text">Cargando tus tareas...</p>
      </section>
    )
  }

  if (todos.length === 0) {
    return (
      <section className="card">
        <p className="muted-text">
          Todavía no tenés tareas guardadas. Usá el formulario de arriba para crear la primera.
        </p>
      </section>
    )
  }

  const completedCount = todos.filter((todo) => todo.completed).length

  return (
    <section className="card">
      <div className="list-header">
        <h2 className="section-title">Tus tareas ({todos.length})</h2>
        <span className="muted-text">
          {completedCount} de {todos.length} completadas
        </span>
      </div>

      <ul className="todo-list">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </section>
  )
}
