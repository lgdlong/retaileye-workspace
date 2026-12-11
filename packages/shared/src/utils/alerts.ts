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

export function hasOpenTaskForCell(
  tasks: readonly Pick<Task, "target" | "status">[],
  shelf: string,
  slot: string,
): boolean {
  const shelfCode = shelf.split(" ")[0] ?? shelf
  return tasks.some(
    (t) => t.status === "Đang mở" && t.target.includes(slot) && t.target.includes(shelfCode),
  )
}
