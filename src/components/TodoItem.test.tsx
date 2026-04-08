import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import TodoItem from "./TodoItem"
import type { Todo } from "../types/todo"

const baseTodo: Todo = {
  id: 1,
  title: "Test todo",
  completed: false,
  createdAt: "2026-01-01T00:00:00.000Z",
}

describe("TodoItem", () => {
  it("renders the todo title", () => {
    render(<TodoItem todo={baseTodo} onDelete={vi.fn()} onToggle={vi.fn()} onUpdate={vi.fn()} />)
    expect(screen.getByText("Test todo")).toBeInTheDocument()
  })

  it("calls onToggle with the correct id when the checkbox is changed", async () => {
    const onToggle = vi.fn()
    render(<TodoItem todo={baseTodo} onDelete={vi.fn()} onToggle={onToggle} onUpdate={vi.fn()} />)
    await userEvent.click(screen.getByRole("checkbox"))
    expect(onToggle).toHaveBeenCalledWith(1)
  })

  it("calls onDelete with the correct id when Delete is clicked", async () => {
    const onDelete = vi.fn()
    render(<TodoItem todo={baseTodo} onDelete={onDelete} onToggle={vi.fn()} onUpdate={vi.fn()} />)
    await userEvent.click(screen.getByRole("button", { name: /delete/i }))
    expect(onDelete).toHaveBeenCalledWith(1)
  })

  it("shows the edit input when Edit is clicked", async () => {
    render(<TodoItem todo={baseTodo} onDelete={vi.fn()} onToggle={vi.fn()} onUpdate={vi.fn()} />)
    await userEvent.click(screen.getByRole("button", { name: /edit/i }))
    expect(screen.getByDisplayValue("Test todo")).toBeInTheDocument()
  })

  it("calls onUpdate with trimmed text when Save is clicked", async () => {
    const onUpdate = vi.fn()
    render(<TodoItem todo={baseTodo} onDelete={vi.fn()} onToggle={vi.fn()} onUpdate={onUpdate} />)
    await userEvent.click(screen.getByRole("button", { name: /edit/i }))
    await userEvent.clear(screen.getByDisplayValue("Test todo"))
    await userEvent.type(screen.getByRole("textbox"), "  Updated title  ")
    await userEvent.click(screen.getByRole("button", { name: /save/i }))
    expect(onUpdate).toHaveBeenCalledWith(1, "Updated title")
  })

  it("does not call onUpdate when Save is clicked with blank text", async () => {
    const onUpdate = vi.fn()
    render(<TodoItem todo={baseTodo} onDelete={vi.fn()} onToggle={vi.fn()} onUpdate={onUpdate} />)
    await userEvent.click(screen.getByRole("button", { name: /edit/i }))
    await userEvent.clear(screen.getByDisplayValue("Test todo"))
    await userEvent.click(screen.getByRole("button", { name: /save/i }))
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it("resets edit text to the current title when Cancel is clicked", async () => {
    render(<TodoItem todo={baseTodo} onDelete={vi.fn()} onToggle={vi.fn()} onUpdate={vi.fn()} />)
    await userEvent.click(screen.getByRole("button", { name: /edit/i }))
    await userEvent.clear(screen.getByDisplayValue("Test todo"))
    await userEvent.type(screen.getByRole("textbox"), "Abandoned edit")
    await userEvent.click(screen.getByRole("button", { name: /cancel/i }))
    expect(screen.getByText("Test todo")).toBeInTheDocument()
  })

  it("renders with line-through style when completed", () => {
    const completed: Todo = { ...baseTodo, completed: true }
    render(<TodoItem todo={completed} onDelete={vi.fn()} onToggle={vi.fn()} onUpdate={vi.fn()} />)
    expect(screen.getByRole("listitem")).toHaveStyle({ textDecoration: "line-through" })
  })

  it("checkbox is checked when todo is completed", () => {
    const completed: Todo = { ...baseTodo, completed: true }
    render(<TodoItem todo={completed} onDelete={vi.fn()} onToggle={vi.fn()} onUpdate={vi.fn()} />)
    expect(screen.getByRole("checkbox")).toBeChecked()
  })
})
