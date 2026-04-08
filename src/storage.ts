import type { Todo, RawTodo } from "./types/todo"

const STORAGE_KEY = "todo-app-todos"
const STORAGE_VERSION_KEY = `${STORAGE_KEY}:version`
const CURRENT_STORAGE_VERSION = 1

export function normalizeTodo(raw: RawTodo): Todo {
  const id = raw.id ?? raw._id ?? raw.identifier ?? Date.now()
  const title = raw.title ?? raw.name ?? raw.text ?? "(untitled)"
  const completed = Boolean(raw.completed ?? raw.done ?? raw.isDone ?? false)
  const createdAt =
    raw.createdAt instanceof Date
      ? raw.createdAt.toISOString()
      : raw.createdAt ?? new Date().toISOString()

  return { id, title, completed, createdAt }
}

function getStoredVersion(): number {
  const version = Number(localStorage.getItem(STORAGE_VERSION_KEY) ?? 0)
  return Number.isFinite(version) ? version : 0
}

function migrateTodos(todos: Todo[], version: number): Todo[] {
  let migrated = todos

  if (version < 1) {
    // Version 1 rewrites previously seeded todos into the canonical schema.
    migrated = todos.map((todo) => normalizeTodo(todo))
  }

  return migrated
}

export function loadFromStorage(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const normalized = parsed.map((item: RawTodo) => normalizeTodo(item))
    const migrated = migrateTodos(normalized, getStoredVersion())

    if (
      JSON.stringify(parsed) !== JSON.stringify(migrated) ||
      getStoredVersion() !== CURRENT_STORAGE_VERSION
    ) {
      saveToStorage(migrated)
    }

    return migrated
  } catch {
    return []
  }
}

export function saveToStorage(data: Todo[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  localStorage.setItem(STORAGE_VERSION_KEY, String(CURRENT_STORAGE_VERSION))
}

export function initializeStorage(seedData: Todo[]): void {
  if (!localStorage.getItem(STORAGE_KEY)) {
    saveToStorage(seedData)
    return
  }

  loadFromStorage()
}
