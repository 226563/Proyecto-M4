import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Todo } from '../types/todo'
import { TodoList } from './TodoList'

function createTodo(id: string, title: string, completed = false): Todo {
  return {
    id,
    title,
    description: '',
    completed,
    userId: 'user-1',
    createdAt: null,
    updatedAt: null,
  }
}

describe('lista de tareas', () => {
  it('muestra un mensaje mientras las tareas se cargan', () => {
    render(
      <TodoList
        todos={[]}
        loading
        onToggle={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    )

    expect(screen.getByText('Cargando tus tareas...')).toBeInTheDocument()
  })

  it('muestra las tareas y el total completado', () => {
    render(
      <TodoList
        todos={[createTodo('todo-1', 'Estudiar', true), createTodo('todo-2', 'Leer')]}
        loading={false}
        onToggle={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Tus tareas (2)' })).toBeInTheDocument()
    expect(screen.getByText('1 de 2 completadas')).toBeInTheDocument()
    expect(screen.getByText('Estudiar')).toBeInTheDocument()
    expect(screen.getByText('Leer')).toBeInTheDocument()
  })

  it('avisa cuando todavía no hay tareas', () => {
    render(
      <TodoList
        todos={[]}
        loading={false}
        onToggle={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    )

    expect(
      screen.getByText('Todavía no tenés tareas guardadas. Usá el formulario de arriba para crear la primera.'),
    ).toBeInTheDocument()
  })

  it('permite marcar una tarea como completada', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn().mockResolvedValue(undefined)

    render(
      <TodoList
        todos={[createTodo('todo-1', 'Estudiar')]}
        loading={false}
        onToggle={onToggle}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    )

    await user.click(screen.getByRole('checkbox', { name: 'Marcar "Estudiar" como completada' }))

    expect(onToggle).toHaveBeenCalledWith('todo-1', true)
  })
})
