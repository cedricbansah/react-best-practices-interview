import { useRef, useState, memo } from "react"

interface AddTodoProps {
  onAdd: (text: string) => void
}

function AddTodo({ onAdd }: AddTodoProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = inputRef.current?.value.trim() ?? ""
    if (!trimmed) {
      setError("Please enter a task before adding.")
      return
    }
    setError(null)
    onAdd(trimmed)
    if (inputRef.current) inputRef.current.value = ""
  }

  return (
    <div style={{ marginBottom: "16px" }}>
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "8px" }}>
        <input
          ref={inputRef}
          type="text"
          placeholder="What needs to be done?"
          style={{ flex: 1, padding: "8px" }}
          onChange={() => {
            if (error) setError(null)
          }}
        />
        <button type="submit">Add</button>
      </form>
      {error && (
        <p
          role="alert"
          style={{ color: "red", margin: "4px 0 0", fontSize: "13px" }}
        >
          {error}
        </p>
      )}
    </div>
  )
}

export default memo(AddTodo)
