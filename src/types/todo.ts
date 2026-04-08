export interface Todo {
  id: string | number
  title: string
  completed: boolean
  createdAt?: string
}

// Only used inside normalizeTodo to handle the inconsistent seed schema
export interface RawTodo {
  id?: string | number
  _id?: string | number
  identifier?: string | number
  title?: string
  name?: string
  text?: string
  completed?: boolean | null
  done?: boolean | null
  isDone?: boolean | null
  createdAt?: string | Date
}
