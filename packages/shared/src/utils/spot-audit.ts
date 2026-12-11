import type { SpotAudit } from "../types"

function formatTime(now: Date): string {
  const hh = String(now.getHours()).padStart(2, "0")
  const mm = String(now.getMinutes()).padStart(2, "0")
  return `${hh}:${mm}`
}

export function deriveExpiry(task: SpotAudit, now: Date = new Date()): SpotAudit {
  if (task.status === "Hoàn tất" || task.status === "Quá hạn") {
    return task
  }
  if (!task.deadlineIso) {
    return task
  }
  const deadlineMs = new Date(task.deadlineIso).getTime()
  if (Number.isNaN(deadlineMs) || now.getTime() <= deadlineMs) {
    return task
  }
  return {
    ...task,
    status: "Quá hạn",
    overdueReason: task.assignee ? "not_completed" : "no_accept",
    badge: "badge-danger",
  }
}

export function canAccept(task: SpotAudit, now: Date = new Date()): boolean {
  const current = deriveExpiry(task, now)
  return current.status === "Mở" && !current.assignee
}

export function acceptTask(
  task: SpotAudit,
  assignee: string,
  now: Date = new Date(),
): { ok: true; task: SpotAudit } | { ok: false; reason: string } {
  const current = deriveExpiry(task, now)
  if (current.status === "Quá hạn") {
    return { ok: false, reason: "Nhiệm vụ đã quá hạn" }
  }
  if (current.assignee || current.status !== "Mở") {
    return { ok: false, reason: "Đã có người nhận" }
  }
  return {
    ok: true,
    task: {
      ...current,
      status: "Đã nhận",
      assignee,
      acceptedAt: formatTime(now),
      badge: "badge-warning",
    },
  }
}

export function completeTask(
  task: SpotAudit,
  now: Date = new Date(),
): { ok: true; task: SpotAudit } | { ok: false; reason: string } {
  const current = deriveExpiry(task, now)
  if (current.status === "Quá hạn") {
    return { ok: false, reason: "Nhiệm vụ đã quá hạn" }
  }
  if (current.status !== "Đã nhận") {
    return { ok: false, reason: "Nhiệm vụ chưa được nhận" }
  }
  const required = current.shelves.length > 0 ? current.shelves : [current.shelf]
  const captured = new Set(current.capturedShelves)
  const remaining = required.filter((s) => !captured.has(s))
  if (remaining.length > 0) {
    return { ok: false, reason: `Còn ${remaining.length} kệ chưa chụp` }
  }
  return {
    ok: true,
    task: {
      ...current,
      status: "Hoàn tất",
      completedAt: formatTime(now),
      overdueReason: "none",
      badge: "badge-success",
    },
  }
}
