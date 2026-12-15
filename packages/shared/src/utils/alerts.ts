import type { Alert, AlertResolutionStatus, Task } from "../types"

export type AlertQueueTab = "needs_action" | "resolved"

export const LOW_CONFIDENCE_THRESHOLD = 75

const UNCHECKED_STATUSES = new Set<AlertResolutionStatus>([
  "Bỏ qua",
  "Lật lại",
  "hệ thống nhận diện sai",
])

const NEEDS_ACTION_STATUSES = new Set<AlertResolutionStatus>(["Mở", "Hết kho", "Lật lại"])

export function isLowConfidence(confidence: number): boolean {
  return confidence < LOW_CONFIDENCE_THRESHOLD
}

export function countsAsChecked(
  alert: Pick<Alert, "resolutionStatus"> & Partial<Pick<Alert, "reviewStatus">>,
): boolean {
  if (alert.reviewStatus === "dismissed") return false
  return !UNCHECKED_STATUSES.has(alert.resolutionStatus)
}

export function deriveQueueTab(
  alert: Pick<Alert, "resolutionStatus"> & Partial<Pick<Alert, "reviewStatus">>,
): AlertQueueTab {
  if (alert.reviewStatus === "pending_review") return "needs_action"
  if (alert.reviewStatus === "dismissed") return "resolved"
  return NEEDS_ACTION_STATUSES.has(alert.resolutionStatus) ? "needs_action" : "resolved"
}

export function isAuditAttentionAlert(
  alert: Pick<Alert, "confidence" | "resolutionStatus"> & Partial<Pick<Alert, "reviewStatus">>,
): boolean {
  return (
    alert.confidence < LOW_CONFIDENCE_THRESHOLD ||
    alert.reviewStatus === "dismissed" ||
    alert.resolutionStatus === "hệ thống nhận diện sai" ||
    alert.resolutionStatus === "Lật lại"
  )
}

type TaskCellMatch = Pick<Task, "target" | "status"> & Partial<Pick<Task, "shelf" | "slot">>

function shelfCode(shelf: string): string {
  const words = shelf.trim().split(/\s+/)
  if (words[0] === "Kệ" && words[1]) return `${words[0]} ${words[1]}`
  return words[0] ?? shelf
}

export function findOpenTaskForCell<T extends TaskCellMatch>(
  tasks: readonly T[],
  shelf: string,
  slot: string,
): T | undefined {
  const code = shelfCode(shelf)
  return tasks.find((t) => {
    if (t.status !== "Đang mở") return false
    if (t.shelf !== undefined || t.slot !== undefined) {
      return t.shelf === shelf && t.slot === slot
    }
    return t.target.includes(slot) && t.target.includes(code)
  })
}

export function hasOpenTaskForCell(
  tasks: readonly TaskCellMatch[],
  shelf: string,
  slot: string,
): boolean {
  return findOpenTaskForCell(tasks, shelf, slot) !== undefined
}
