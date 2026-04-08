import { useState, useEffect, useCallback, useMemo } from "react"
import { loadFromStorage, saveToStorage } from "./storage"
import TodoList from "./components/TodoList"
import AddTodo from "./components/AddTodo"
import type { Todo } from "./types/todo"

type FilterType = "all" | "active" | "completed"

function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [filter, setFilter] = useState<FilterType>("all")
  const [searchQuery, setSearchQuery] = useState<string>("")

  useEffect(() => {
    setTodos(loadFromStorage())
  }, [])

  const addTodo = useCallback((text: string) => {
    const newTodo: Todo = {
      id: Date.now(),
      title: text,
      completed: false,
      createdAt: new Date().toISOString(),
    }
    setTodos((prev) => {
      const updated = [...prev, newTodo]
      saveToStorage(updated)
      return updated
    })
  }, [])

  const deleteTodo = useCallback((id: string | number) => {
    setTodos((prev) => {
      const updated = prev.filter((t) => t.id !== id)
      saveToStorage(updated)
      return updated
    })
  }, [])

  const toggleTodo = useCallback((id: string | number) => {
    setTodos((prev) => {
      const updated = prev.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t,
      )
      saveToStorage(updated)
      return updated
    })
  }, [])

  const updateTodo = useCallback((id: string | number, text: string) => {
    setTodos((prev) => {
      const updated = prev.map((t) =>
        t.id === id ? { ...t, title: text } : t,
      )
      saveToStorage(updated)
      return updated
    })
  }, [])

  const filteredTodos = useMemo(() => {
    let result = todos

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter((t) => t.title.toLowerCase().includes(q))
    }

    if (filter === "active") {
      return result.filter((t) => !t.completed)
    } else if (filter === "completed") {
      return result.filter((t) => t.completed)
    }

    return result
  }, [todos, filter, searchQuery])

  const completedCount = useMemo(
    () => todos.filter((t) => t.completed).length,
    [todos],
  )

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "40px auto",
        padding: "0 16px",
        fontFamily: "sans-serif",
      }}
    >
      <h1>Todo App</h1>

      <input
        type="text"
        placeholder="Search todos..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={{
          width: "100%",
          padding: "8px",
          marginBottom: "16px",
          boxSizing: "border-box",
        }}
      />

      <AddTodo onAdd={addTodo} />

      <div style={{ marginBottom: "16px", display: "flex", gap: "8px" }}>
        <button onClick={() => setFilter("all")}>All</button>
        <button onClick={() => setFilter("active")}>Active</button>
        <button onClick={() => setFilter("completed")}>Completed</button>
      </div>

      <TodoList
        todos={filteredTodos}
        onDelete={deleteTodo}
        onToggle={toggleTodo}
        onUpdate={updateTodo}
      />

      <div
        style={{
          marginTop: "16px",
          color: "#666",
          fontSize: "14px",
          display: "flex",
          gap: "16px",
        }}
      >
        <span>Total: {todos.length}</span>
        <span>Completed: {completedCount}</span>
        <span>Active: {todos.length - completedCount}</span>
      </div>
    </div>
  )
}

export default App
