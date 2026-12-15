import type { SpotAudit } from "../types"

function pad2(n: number): string {
  return String(n).padStart(2, "0")
}

function deadlineLabel(ms: number): string {
  const d = new Date(ms)
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

export function createInitialSpotAudits(nowMs: number = Date.now()): SpotAudit[] {
  const firstDeadline = nowMs + 90 * 60 * 1000
  const secondDeadline = nowMs + 180 * 60 * 1000
  return [
    {
      id: "sa-mobile-1",
      store: "Circle K Q1",
      shelf: "Kệ 1 (mát), Kệ 2 (khô)",
      shelves: ["Kệ 1 (mát)", "Kệ 2 (khô)"],
      timeSlot: "14:00–16:00",
      deadline: deadlineLabel(firstDeadline),
      deadlineIso: new Date(firstDeadline).toISOString(),
      note: "Kiểm tra đột xuất đầu ca chiều",
      status: "Mở",
      assignee: null,
      acceptedAt: null,
      completedAt: null,
      overdueReason: null,
      capturedShelves: [],
      badge: "badge-info",
    },
    {
      id: "sa-mobile-2",
      store: "Circle K Q1",
      shelf: "Kệ 4 (khô)",
      shelves: ["Kệ 4 (khô)"],
      timeSlot: "17:00–19:00",
      deadline: deadlineLabel(secondDeadline),
      deadlineIso: new Date(secondDeadline).toISOString(),
      note: null,
      status: "Mở",
      assignee: null,
      acceptedAt: null,
      completedAt: null,
      overdueReason: null,
      capturedShelves: [],
      badge: "badge-info",
    },
  ]
}
