import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TodoForm } from './TodoForm'

describe('formulario de tareas', () => {
  it('no envía una tarea si el título está vacío', async () => {
    const user = userEvent.setup()
    const onAddTodo = vi.fn().mockResolvedValue(undefined)

    render(<TodoForm onAddTodo={onAddTodo} />)

    await user.click(screen.getByRole('button', { name: 'Agregar tarea' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Escribí un título para la tarea.')
    expect(onAddTodo).not.toHaveBeenCalled()
  })

  it('envía título y descripción, y limpia el formulario al terminar', async () => {
    const user = userEvent.setup()
    const onAddTodo = vi.fn().mockResolvedValue(undefined)

    render(<TodoForm onAddTodo={onAddTodo} />)

    await user.type(screen.getByLabelText('Título'), 'Comprar leche')
    await user.type(screen.getByLabelText('Descripción (opcional)'), 'Sin lactosa')
    await user.click(screen.getByRole('button', { name: 'Agregar tarea' }))

    expect(onAddTodo).toHaveBeenCalledWith({
      title: 'Comprar leche',
      description: 'Sin lactosa',
    })
    expect(screen.getByLabelText('Título')).toHaveValue('')
    expect(screen.getByLabelText('Descripción (opcional)')).toHaveValue('')
  })
})
