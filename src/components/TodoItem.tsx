import { useState, memo } from "react"
import type { Todo } from "../types/todo"

interface TodoItemProps {
  todo: Todo
  onDelete: (id: string | number) => void
  onToggle: (id: string | number) => void
  onUpdate: (id: string | number, text: string) => void
}

function TodoItem({ todo, onDelete, onToggle, onUpdate }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(todo.title)

  const handleSave = () => {
    const trimmed = editText.trim()
    if (!trimmed) return
    onUpdate(todo.id, trimmed)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditText(todo.title)
    setIsEditing(false)
  }

  return (
    <li
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "8px 0",
        borderBottom: "1px solid #eee",
        listStyle: "none",
        textDecoration: todo.completed ? "line-through" : "none",
        opacity: todo.completed ? 0.5 : 1,
      }}
    >
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
      />

      {isEditing ? (
        <>
          <input
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            style={{ flex: 1, padding: "4px" }}
            autoFocus
          />
          <button onClick={handleSave}>Save</button>
          <button onClick={handleCancel}>Cancel</button>
        </>
      ) : (
        <>
          <span style={{ flex: 1 }}>{todo.title}</span>
          <button onClick={() => setIsEditing(true)}>Edit</button>
          <button onClick={() => onDelete(todo.id)}>Delete</button>
        </>
      )}
    </li>
  )
}

export default memo(TodoItem)
