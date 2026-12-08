import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    serverTimestamp,
    updateDoc,
    where,
    type Unsubscribe,
} from 'firebase/firestore'

import { db } from './firebase'
import type {
    CreateTodoInput,
    Todo,
    UpdateTodoInput,
} from '../types/todo'

const TODOS_COLLECTION = 'todos'

export function subscribeToTodos(
    userId: string,
    onSuccess: (todos: Todo[]) => void,
    onError: (error: Error) => void,
): Unsubscribe {
    const todosQuery = query(
        collection(db, TODOS_COLLECTION),
        where('userId', '==', userId),
    )

    return onSnapshot(
        todosQuery,
        (snapshot) => {
            const todos: Todo[] = snapshot.docs.map((document) => ({
                id: document.id,
                ...(document.data() as Omit<Todo, 'id'>),
            }))

            todos.sort((a, b) => {
                const dateA = a.createdAt?.toMillis() ?? 0
                const dateB = b.createdAt?.toMillis() ?? 0
                return dateB - dateA
            })

            onSuccess(todos)
        },
        (error) => onError(error),
    )
}

export async function createTodo(
    userId: string,
    input: CreateTodoInput,
): Promise<void> {
    await addDoc(collection(db, TODOS_COLLECTION), {
        title: input.title.trim(),
        description: input.description.trim(),
        completed: false,
        userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    })
}

export async function updateTodo(
    todoId: string,
    input: UpdateTodoInput,
): Promise<void> {
    const todoReference = doc(db, TODOS_COLLECTION, todoId)
    const sanitizedInput: UpdateTodoInput = { ...input }

    if (typeof sanitizedInput.title === 'string') {
        sanitizedInput.title = sanitizedInput.title.trim()
    }
    if (typeof sanitizedInput.description === 'string') {
        sanitizedInput.description = sanitizedInput.description.trim()
    }

    await updateDoc(todoReference, {
        ...sanitizedInput,
        updatedAt: serverTimestamp(),
    })
}

export async function deleteTodo(todoId: string): Promise<void> {
    await deleteDoc(doc(db, TODOS_COLLECTION, todoId))
}

export async function toggleTodo(
    todoId: string,
    completed: boolean,
): Promise<void> {
    await updateTodo(todoId, { completed })
}