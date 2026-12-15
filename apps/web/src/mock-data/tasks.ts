import { parseTaskCell, type Task, type TaskPriority } from "@retaileye/shared"
import { INITIAL_TASKS } from "./store-manager/seed"

let tasks: Task[] = INITIAL_TASKS.map((t) => ({ ...t }))

export function resetMockTasks(): void {
  tasks = INITIAL_TASKS.map((t) => ({ ...t }))
}

export const mockTaskStore = {
  listTasks(): Task[] {
    return tasks.map((t) => ({ ...t }))
  },

  addTask(input: {
    target: string
    employee: string
    deadline: string
    priority: TaskPriority
    note?: string
    alertId?: string
    shelf?: string
    slot?: string
  }): Task {
    const nextCell = parseTaskCell({
      target: input.target,
      shelf: input.shelf,
      slot: input.slot,
    })
    const existingIndex = nextCell
      ? tasks.findIndex((t) => {
          if (t.status !== "Đang mở") return false
          const cell = parseTaskCell(t)
          return cell?.shelfId === nextCell.shelfId && cell.pos === nextCell.pos
        })
      : -1
    if (existingIndex >= 0) {
      const existing = tasks[existingIndex]!
      const updated: Task = {
        ...existing,
        target: input.target,
        employee: input.employee,
        deadline: input.deadline.trim(),
        priority: input.priority,
      }
      if (input.note?.trim()) updated.note = input.note.trim()
      else delete updated.note
      if (input.alertId) updated.alertId = input.alertId
      if (input.shelf) updated.shelf = input.shelf
      if (input.slot) updated.slot = input.slot
      tasks = tasks.map((t, idx) => (idx === existingIndex ? updated : t))
      return { ...updated }
    }
    const created: Task = {
      id: `t-${Date.now()}`,
      target: input.target,
      employee: input.employee,
      deadline: input.deadline.trim(),
      priority: input.priority,
      status: "Đang mở",
    }
    if (input.note?.trim()) created.note = input.note.trim()
    if (input.alertId) created.alertId = input.alertId
    if (input.shelf) created.shelf = input.shelf
    if (input.slot) created.slot = input.slot
    tasks = [created, ...tasks]
    return { ...created }
  },

  completeTasksForCell(shelfId: string, pos: string): void {
    tasks = tasks.map((task) => {
      if (task.status !== "Đang mở") return task
      const cell = parseTaskCell(task)
      return cell?.shelfId === shelfId && cell.pos === pos
        ? { ...task, status: "Hoàn thành" }
        : task
    })
  },
}
