import { acceptTask, completeTask, deriveExpiry, type SpotAudit } from "@retaileye/shared"
import { INITIAL_SPOT_AUDIT_HISTORY } from "./chain-manager/seed"
import { createStaffSpotAudits } from "./staff/seed"

export const SPOT_AUDIT_QUERY_KEY = ["spot-audit-shared"] as const

function pad2(n: number): string {
  return String(n).padStart(2, "0")
}

export function formatSpotAuditDeadline(value: string): string {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

const initialHistoryIds = new Set(INITIAL_SPOT_AUDIT_HISTORY.map((item) => item.id))

let historyState: SpotAudit[] = structuredClone(INITIAL_SPOT_AUDIT_HISTORY)
let staffState: SpotAudit[] = createStaffSpotAudits()

export function resetSpotAuditStore(): void {
  historyState = structuredClone(INITIAL_SPOT_AUDIT_HISTORY)
  staffState = createStaffSpotAudits()
}

function refreshExpiries(now: Date = new Date()): void {
  historyState = historyState.map((item) => deriveExpiry(item, now))
  staffState = staffState.map((item) => deriveExpiry(item, now))
}

function cloneAudit(item: SpotAudit): SpotAudit {
  return {
    ...item,
    shelves: [...item.shelves],
    capturedShelves: [...item.capturedShelves],
  }
}

function updateTask(taskId: string, update: (task: SpotAudit) => SpotAudit): SpotAudit | null {
  let updated: SpotAudit | null = null
  historyState = historyState.map((item) => {
    if (item.id !== taskId) return item
    updated = update(item)
    return updated
  })
  if (updated) return updated
  staffState = staffState.map((item) => {
    if (item.id !== taskId) return item
    updated = update(item)
    return updated
  })
  return updated
}

export const spotAuditStore = {
  listHistory(): SpotAudit[] {
    refreshExpiries()
    return historyState.map(cloneAudit)
  },

  listOpenForStore(storeName: string): SpotAudit[] {
    refreshExpiries()
    // Staff sees the mobile-equivalent seed audits plus any audits sent at runtime;
    // legacy seeded chain rows stay in listHistory only.
    const open = [...staffState, ...historyState.filter((item) => !initialHistoryIds.has(item.id))]
    return open
      .filter(
        (item) => item.store === storeName && (item.status === "Mở" || item.status === "Đã nhận"),
      )
      .map(cloneAudit)
  },

  getById(taskId: string): SpotAudit | null {
    refreshExpiries()
    const found =
      staffState.find((item) => item.id === taskId) ??
      historyState.find((item) => item.id === taskId)
    return found ? cloneAudit(found) : null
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
    return cloneAudit(created)
  },

  acceptSpotAudit(
    taskId: string,
    assignee: string,
  ): { ok: true; task: SpotAudit } | { ok: false; reason: string } {
    refreshExpiries()
    const target = spotAuditStore.getById(taskId)
    if (!target) return { ok: false, reason: "Không tìm thấy nhiệm vụ" }
    const res = acceptTask(target, assignee)
    if (!res.ok) return res
    const saved = updateTask(taskId, () => res.task)
    return saved
      ? { ok: true, task: cloneAudit(saved) }
      : { ok: false, reason: "Không tìm thấy nhiệm vụ" }
  },

  markShelfCaptured(taskId: string, shelfId: string): SpotAudit | null {
    refreshExpiries()
    const target = spotAuditStore.getById(taskId)
    if (!target) return null
    const taskShelves = target.shelves.length > 0 ? target.shelves : [target.shelf]
    const matched = taskShelves.find((ts) => ts === shelfId || ts.startsWith(`${shelfId} `))
    if (!matched) return cloneAudit(target)
    const updated: SpotAudit = target.capturedShelves.includes(matched)
      ? target
      : { ...target, capturedShelves: [...target.capturedShelves, matched] }
    const saved = updateTask(taskId, () => updated)
    return saved ? cloneAudit(saved) : null
  },

  completeSpotAudit(taskId: string): { ok: true; task: SpotAudit } | { ok: false; reason: string } {
    refreshExpiries()
    const target = spotAuditStore.getById(taskId)
    if (!target) return { ok: false, reason: "Không tìm thấy nhiệm vụ" }
    const res = completeTask(target)
    if (!res.ok) return res
    const saved = updateTask(taskId, () => res.task)
    return saved
      ? { ok: true, task: cloneAudit(saved) }
      : { ok: false, reason: "Không tìm thấy nhiệm vụ" }
  },
}
