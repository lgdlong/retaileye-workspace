import { acceptTask, completeTask, deriveExpiry, type SpotAudit } from "@retaileye/shared"
import { INITIAL_SPOT_AUDIT_HISTORY } from "./chain-manager/seed"

export const SPOT_AUDIT_QUERY_KEY = ["spot-audit-shared"] as const

function pad2(n: number): string {
  return String(n).padStart(2, "0")
}

export function formatSpotAuditDeadline(value: string): string {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

let historyState: SpotAudit[] = structuredClone(INITIAL_SPOT_AUDIT_HISTORY)

export function resetSpotAuditStore(): void {
  historyState = structuredClone(INITIAL_SPOT_AUDIT_HISTORY)
}

function refreshExpiries(now: Date = new Date()): void {
  historyState = historyState.map((item) => deriveExpiry(item, now))
}

export const spotAuditStore = {
  listHistory(): SpotAudit[] {
    refreshExpiries()
    return historyState.map((item) => ({
      ...item,
      shelves: [...item.shelves],
      capturedShelves: [...item.capturedShelves],
    }))
  },

  listOpenForStore(storeName: string): SpotAudit[] {
    refreshExpiries()
    return historyState
      .filter(
        (item) => item.store === storeName && (item.status === "Mở" || item.status === "Đã nhận"),
      )
      .map((item) => ({
        ...item,
        shelves: [...item.shelves],
        capturedShelves: [...item.capturedShelves],
      }))
  },

  getById(taskId: string): SpotAudit | null {
    refreshExpiries()
    const found = historyState.find((item) => item.id === taskId)
    if (!found) return null
    return {
      ...found,
      shelves: [...found.shelves],
      capturedShelves: [...found.capturedShelves],
    }
  },

  sendSpotAudit(input: {
    storeName: string
    shelves: string[]
    timeSlot: string
    deadline: string
    note?: string
  }): SpotAudit {
    const cleanShelves = input.shelves.filter(Boolean)
    const created: SpotAudit = {
      id: `sa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      store: input.storeName,
      shelf: cleanShelves.join(", "),
      shelves: cleanShelves,
      timeSlot: input.timeSlot,
      deadline: formatSpotAuditDeadline(input.deadline),
      deadlineIso: input.deadline,
      note: input.note?.trim() || null,
      status: "Mở",
      assignee: null,
      acceptedAt: null,
      completedAt: null,
      overdueReason: null,
      capturedShelves: [],
      badge: "badge-info",
    }
    historyState = [created, ...historyState]
    return { ...created, shelves: [...created.shelves], capturedShelves: [] }
  },

  acceptSpotAudit(
    taskId: string,
    assignee: string,
  ): { ok: true; task: SpotAudit } | { ok: false; reason: string } {
    refreshExpiries()
    const target = historyState.find((item) => item.id === taskId)
    if (!target) return { ok: false, reason: "Không tìm thấy nhiệm vụ" }
    const res = acceptTask(target, assignee)
    if (!res.ok) return res
    historyState = historyState.map((item) => (item.id === taskId ? res.task : item))
    return res
  },

  markShelfCaptured(taskId: string, shelfId: string): SpotAudit | null {
    refreshExpiries()
    const target = historyState.find((item) => item.id === taskId)
    if (!target) return null
    const taskShelves = target.shelves.length > 0 ? target.shelves : [target.shelf]
    if (!taskShelves.includes(shelfId)) return target
    if (target.capturedShelves.includes(shelfId)) return target
    const updated: SpotAudit = {
      ...target,
      capturedShelves: [...target.capturedShelves, shelfId],
    }
    historyState = historyState.map((item) => (item.id === taskId ? updated : item))
    return updated
  },

  completeSpotAudit(taskId: string): { ok: true; task: SpotAudit } | { ok: false; reason: string } {
    refreshExpiries()
    const target = historyState.find((item) => item.id === taskId)
    if (!target) return { ok: false, reason: "Không tìm thấy nhiệm vụ" }
    const res = completeTask(target)
    if (!res.ok) return res
    historyState = historyState.map((item) => (item.id === taskId ? res.task : item))
    return res
  },
}
