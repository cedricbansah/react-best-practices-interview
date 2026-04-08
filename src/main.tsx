import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App"
import { initializeStorage } from "./storage"
import type { Todo } from "./types/todo"

const seedData: Todo[] = [
  { id: 1, title: "Buy groceries", completed: false, createdAt: new Date().toISOString() },
  { id: 2, title: "Walk the dog", completed: true, createdAt: new Date().toISOString() },
  { id: 3, title: "Read a book", completed: false, createdAt: new Date().toISOString() },
  { id: 4, title: "Fix the bug", completed: false, createdAt: new Date().toISOString() },
  { id: 5, title: "Call mom", completed: false, createdAt: new Date().toISOString() },
]

initializeStorage(seedData)

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
