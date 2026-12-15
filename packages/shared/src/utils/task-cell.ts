import type { Task } from "../types"

export interface TaskCell {
  shelfId: string
  pos: string
}

export function parseTaskCell(task: Pick<Task, "target" | "shelf" | "slot">): TaskCell | null {
  const shelfId = task.shelf?.replace(/\s*\(.*\)$/, "") ?? task.target.match(/^(Kệ\s+\d+)/)?.[1]
  const pos = task.slot ?? task.target.match(/·\s*(H\d+·C\d+)/)?.[1]
  return shelfId && pos ? { shelfId, pos } : null
}
