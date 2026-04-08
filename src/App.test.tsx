import { describe, it, expect, beforeEach } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import App from "./App"

beforeEach(() => localStorage.clear())

describe("App — add todo", () => {
  it("adds a todo and displays it in the list", async () => {
    render(<App />)
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "Write tests")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))
    expect(screen.getByText("Write tests")).toBeInTheDocument()
  })

  it("does not add a todo when the input is empty", async () => {
    render(<App />)
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))
    expect(screen.getByRole("alert")).toBeInTheDocument()
    expect(screen.getByText(/no todos yet/i)).toBeInTheDocument()
  })

  it("does not add a todo when the input is whitespace only", async () => {
    render(<App />)
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "   ")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))
    expect(screen.getByText(/no todos yet/i)).toBeInTheDocument()
  })
})

describe("App — delete todo", () => {
  it("deletes the correct todo and keeps all others", async () => {
    render(<App />)
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "First")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "Second")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))

    const deleteButtons = screen.getAllByRole("button", { name: /delete/i })
    await userEvent.click(deleteButtons[0])

    expect(screen.queryByText("First")).not.toBeInTheDocument()
    expect(screen.getByText("Second")).toBeInTheDocument()
  })

  it("updates the Total count after deletion", async () => {
    render(<App />)
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "Only todo")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))

    expect(screen.getByText("Total: 1")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: /delete/i }))
    expect(screen.getByText("Total: 0")).toBeInTheDocument()
  })
})

describe("App — toggle todo", () => {
  it("marks a todo as completed when its checkbox is clicked", async () => {
    render(<App />)
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "Toggle me")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))

    await userEvent.click(screen.getByRole("checkbox"))
    expect(screen.getByText("Completed: 1")).toBeInTheDocument()
  })

  it("unchecks a completed todo when its checkbox is clicked again", async () => {
    render(<App />)
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "Toggle back")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))

    await userEvent.click(screen.getByRole("checkbox"))
    await userEvent.click(screen.getByRole("checkbox"))
    expect(screen.getByText("Completed: 0")).toBeInTheDocument()
  })
})

describe("App — filter", () => {
  it("shows only active todos when Active filter is selected", async () => {
    render(<App />)
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "Active todo")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "Done todo")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))

    const checkboxes = screen.getAllByRole("checkbox")
    await userEvent.click(checkboxes[1])

    await userEvent.click(screen.getByRole("button", { name: /^active$/i }))
    expect(screen.getByText("Active todo")).toBeInTheDocument()
    expect(screen.queryByText("Done todo")).not.toBeInTheDocument()
  })

  it("shows only completed todos when Completed filter is selected", async () => {
    render(<App />)
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "Active todo")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "Done todo")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))

    const checkboxes = screen.getAllByRole("checkbox")
    await userEvent.click(checkboxes[1])

    await userEvent.click(screen.getByRole("button", { name: /^completed$/i }))
    expect(screen.queryByText("Active todo")).not.toBeInTheDocument()
    expect(screen.getByText("Done todo")).toBeInTheDocument()
  })

  it("shows all todos when All filter is selected after filtering", async () => {
    render(<App />)
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "One")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "Two")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))

    await userEvent.click(screen.getByRole("button", { name: /^active$/i }))
    await userEvent.click(screen.getByRole("button", { name: /^all$/i }))
    expect(screen.getByText("One")).toBeInTheDocument()
    expect(screen.getByText("Two")).toBeInTheDocument()
  })
})

describe("App — search", () => {
  it("filters todos by search query (case-insensitive)", async () => {
    render(<App />)
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "Buy milk")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "Walk dog")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))

    await userEvent.type(screen.getByPlaceholderText(/search todos/i), "BUY")
    expect(screen.getByText("Buy milk")).toBeInTheDocument()
    expect(screen.queryByText("Walk dog")).not.toBeInTheDocument()
  })

  it("does not crash when searching with todos loaded from legacy localStorage schema", async () => {
    localStorage.setItem(
      "todo-app-todos",
      JSON.stringify([
        { _id: 99, name: "Legacy item", done: false },
        { id: 6, completed: false },
      ]),
    )
    render(<App />)
    const searchInput = screen.getByPlaceholderText(/search todos/i)
    await userEvent.type(searchInput, "leg")
    expect(screen.getByText("Legacy item")).toBeInTheDocument()
  })
})

describe("App — persistence", () => {
  it("persists a new todo to localStorage", async () => {
    render(<App />)
    await userEvent.type(screen.getByPlaceholderText(/what needs to be done/i), "Persisted")
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }))
    const stored = JSON.parse(localStorage.getItem("todo-app-todos")!)
    expect(stored.some((t: { title: string }) => t.title === "Persisted")).toBe(true)
  })

  it("loads from localStorage on mount", async () => {
    localStorage.setItem(
      "todo-app-todos",
      JSON.stringify([{ id: 1, title: "Stored todo", completed: false }]),
    )
    render(<App />)
    expect(await screen.findByText("Stored todo")).toBeInTheDocument()
  })

  it("renders empty state when localStorage is corrupted", () => {
    localStorage.setItem("todo-app-todos", "INVALID_JSON")
    render(<App />)
    expect(screen.getByText(/no todos yet/i)).toBeInTheDocument()
  })
})
