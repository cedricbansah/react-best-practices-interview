import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import AddTodo from "./AddTodo"

describe("AddTodo", () => {
  it("calls onAdd with trimmed text on valid submit", async () => {
    const onAdd = vi.fn()
    render(<AddTodo onAdd={onAdd} />)
    await userEvent.type(screen.getByRole("textbox"), "  Buy milk  ")
    await userEvent.click(screen.getByRole("button", { name: /add/i }))
    expect(onAdd).toHaveBeenCalledWith("Buy milk")
    expect(onAdd).toHaveBeenCalledTimes(1)
  })

  it("shows error and does not call onAdd when input is empty", async () => {
    const onAdd = vi.fn()
    render(<AddTodo onAdd={onAdd} />)
    await userEvent.click(screen.getByRole("button", { name: /add/i }))
    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole("alert")).toHaveTextContent(/please enter a task/i)
  })

  it("shows error and does not call onAdd when input is whitespace only", async () => {
    const onAdd = vi.fn()
    render(<AddTodo onAdd={onAdd} />)
    await userEvent.type(screen.getByRole("textbox"), "   ")
    await userEvent.click(screen.getByRole("button", { name: /add/i }))
    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole("alert")).toBeInTheDocument()
  })

  it("clears the error when the user starts typing after a failed submit", async () => {
    const onAdd = vi.fn()
    render(<AddTodo onAdd={onAdd} />)
    await userEvent.click(screen.getByRole("button", { name: /add/i }))
    expect(screen.getByRole("alert")).toBeInTheDocument()
    await userEvent.type(screen.getByRole("textbox"), "a")
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
  })

  it("clears the input after a successful add", async () => {
    const onAdd = vi.fn()
    render(<AddTodo onAdd={onAdd} />)
    const input = screen.getByRole("textbox")
    await userEvent.type(input, "Do laundry")
    await userEvent.click(screen.getByRole("button", { name: /add/i }))
    expect(input).toHaveValue("")
  })
})
