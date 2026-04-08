import { memo } from "react"
import type { Todo } from "../types/todo"
import TodoItem from "./TodoItem"

interface TodoListProps {
  todos: Todo[]
  onDelete: (id: string | number) => void
  onToggle: (id: string | number) => void
  onUpdate: (id: string | number, text: string) => void
}

function TodoList({ todos, onDelete, onToggle, onUpdate }: TodoListProps) {
  if (todos.length === 0) {
    return <p style={{ color: "#999" }}>No todos yet. Add one above!</p>
  }

  return (
    <ul style={{ padding: 0, margin: 0 }}>
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onDelete={onDelete}
          onToggle={onToggle}
          onUpdate={onUpdate}
        />
      ))}
    </ul>
  )
}

export default memo(TodoList)
