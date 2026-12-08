import type { Timestamp } from 'firebase/firestore'

export interface Todo {
    id: string
    title: string
    description: string
    completed: boolean
    userId: string
    createdAt: Timestamp | null
    updatedAt: Timestamp | null
}

export interface CreateTodoInput {
    title: string
    description: string
}

export type UpdateTodoInput = Partial<CreateTodoInput> & {
    completed?: boolean
}