import { describe, it, expect, beforeEach } from "vitest"
import { normalizeTodo, loadFromStorage, saveToStorage } from "./storage"

describe("normalizeTodo", () => {
  it("uses id when present", () => {
    expect(normalizeTodo({ id: 1, title: "Test", completed: false }).id).toBe(1)
  })

  it("falls back to _id when id is absent", () => {
    expect(normalizeTodo({ _id: 42, title: "Test" }).id).toBe(42)
  })

  it("falls back to identifier when id and _id are absent", () => {
    expect(normalizeTodo({ identifier: 99, title: "Test" }).id).toBe(99)
  })

  it("uses title when present", () => {
    expect(normalizeTodo({ id: 1, title: "Groceries" }).title).toBe("Groceries")
  })

  it("falls back to name when title is absent", () => {
    expect(normalizeTodo({ id: 1, name: "Walk dog" }).title).toBe("Walk dog")
  })

  it("falls back to text when title and name are absent", () => {
    expect(normalizeTodo({ id: 1, text: "Read book" }).title).toBe("Read book")
  })

  it("uses (untitled) when no text field is present", () => {
    expect(normalizeTodo({ id: 1 }).title).toBe("(untitled)")
  })

  it("normalizes completed from done", () => {
    expect(normalizeTodo({ id: 1, title: "T", done: true }).completed).toBe(true)
  })

  it("normalizes completed from isDone", () => {
    expect(normalizeTodo({ id: 1, title: "T", isDone: true }).completed).toBe(true)
  })

  it("coerces null completed to false", () => {
    expect(normalizeTodo({ id: 1, title: "T", completed: null }).completed).toBe(false)
  })

  it("defaults completed to false when no status field is present", () => {
    expect(normalizeTodo({ id: 1, title: "T" }).completed).toBe(false)
  })
})

describe("loadFromStorage", () => {
  beforeEach(() => localStorage.clear())

  it("returns [] when localStorage is empty", () => {
    expect(loadFromStorage()).toEqual([])
  })

  it("returns [] when localStorage contains invalid JSON", () => {
    localStorage.setItem("todo-app-todos", "NOT_VALID_JSON")
    expect(loadFromStorage()).toEqual([])
  })

  it("returns [] when localStorage contains a non-array value", () => {
    localStorage.setItem("todo-app-todos", JSON.stringify({ not: "array" }))
    expect(loadFromStorage()).toEqual([])
  })

  it("normalizes items on load", () => {
    localStorage.setItem(
      "todo-app-todos",
      JSON.stringify([{ _id: 1, name: "Legacy item", done: false }]),
    )
    const result = loadFromStorage()
    expect(result[0]).toMatchObject({ id: 1, title: "Legacy item", completed: false })
  })

  it("handles item with no text field without crashing", () => {
    localStorage.setItem(
      "todo-app-todos",
      JSON.stringify([{ id: 6, completed: false }]),
    )
    const result = loadFromStorage()
    expect(result[0].title).toBe("(untitled)")
  })
})

describe("saveToStorage", () => {
  beforeEach(() => localStorage.clear())

  it("persists todos to localStorage", () => {
    const todos = [{ id: 1, title: "Test", completed: false, createdAt: "2026-01-01T00:00:00.000Z" }]
    saveToStorage(todos)
    const raw = localStorage.getItem("todo-app-todos")
    expect(JSON.parse(raw!)).toEqual(todos)
  })
})
