import {
  type AlertResolutionStatus,
  type AlertType,
  buildRefillRun,
  parseShelfIds,
  type RefillRun,
  type StaffAlert,
  type StaffBackroomRequest,
  type StaffCapture,
  type StaffNotification,
  type StaffOpenTask,
  type StaffShelf,
  type StaffShelfCell,
  type StaffShift,
  type StaffShiftList,
  type StaffStoreInfo,
  type Task,
} from "@retaileye/shared"
import { alertResolutionsStore, resetAlertResolutions } from "@/mock-data/alert-resolutions"
import { resetSpotAuditStore, spotAuditStore } from "@/mock-data/spot-audit"
import { mockTaskStore } from "@/mock-data/tasks"
import {
  STAFF_ALERTS,
  STAFF_BASE_CELLS,
  STAFF_NOTIFICATIONS,
  STAFF_PLANOGRAM_VARIANTS,
  STAFF_SHELVES,
  STAFF_SHIFTS,
  STAFF_STORE,
} from "@/mock-data/staff/seed"

interface StaffState {
  cellsByShelf: Record<string, StaffShelfCell[]>
  capturedShelves: Record<string, boolean>
  auditContaminated: Record<string, boolean>
  resolvedKeys: Record<string, boolean>
  resolutions: Record<
    string,
    { status: AlertResolutionStatus; by: string; at: string; reason: string | null }
  >
  alerts: StaffAlert[]
  backroomRequests: StaffBackroomRequest[]
  captures: StaffCapture[]
  // shortcut: tick chỉ sống trong RAM của mock store; thay bằng API khi có backend
  picked: Record<string, boolean>
}

function createInitialState(): StaffState {
  return {
    cellsByShelf: {},
    capturedShelves: {},
    auditContaminated: {},
    resolvedKeys: {},
    resolutions: {},
    alerts: STAFF_ALERTS.map((a) => ({
      ...a,
      history: a.history.map((h) => ({ ...h })),
    })),
    backroomRequests: [],
    captures: [],
    picked: {},
  }
}

let state: StaffState = createInitialState()

function ensureShelfCells(shelfId: string): StaffShelfCell[] {
  if (!state.cellsByShelf[shelfId]) {
    const variant = STAFF_PLANOGRAM_VARIANTS[shelfId] ?? {}
    state.cellsByShelf[shelfId] = STAFF_BASE_CELLS.map((base) => {
      const cell: StaffShelfCell = { ...base }
      const raw = variant[cell.pos]
      if (!raw) return cell

      const next = typeof raw === "string" ? raw : raw.status
      if (typeof raw !== "string") {
        if (raw.sku !== undefined) cell.sku = raw.sku
        if (raw.skuColor !== undefined) cell.skuColor = raw.skuColor
      }
      cell.status = next
      const full = cell.facing.split("/")[1] || "4"
      if (next === "unchecked") {
        cell.facing = "—"
        cell.conf = 40
      } else if (next === "empty") {
        cell.facing = `0/${full}`
        cell.conf = 70
      } else if (next === "low") {
        cell.facing = `1/${full}`
        cell.conf = 80
      } else if (next === "ok") {
        cell.facing = `${full}/${full}`
        cell.conf = Math.max(cell.conf, 92)
      }
      return cell
    })
  }
  return state.cellsByShelf[shelfId]
}

function computeDynamicShift(shift: StaffShift): StaffShift {
  if (shift.status === "Đã xong") {
    return { ...shift }
  }
  const shelfIds = parseShelfIds(shift.shelves)
  if (shelfIds.length === 0) {
    return { ...shift }
  }
  const capturedCount = shelfIds.filter((id) => Boolean(state.capturedShelves[id])).length
  if (capturedCount === 0) {
    return { ...shift }
  }
  const allDone = capturedCount >= shelfIds.length
  return {
    ...shift,
    progress: `${capturedCount}/${shelfIds.length} kệ chụp`,
    status: allDone ? "Đã xong" : "Đang làm",
    action: allDone ? "done" : "capture",
  }
}

function markAuditContamination(shelfId: string): void {
  for (const task of spotAuditStore.listOpenForStore(STAFF_STORE.store)) {
    if (task.status !== "Đã nhận" || task.assignee !== STAFF_STORE.staff) continue
    const targetShelves = task.shelves.length > 0 ? task.shelves : [task.shelf]
    const matched = targetShelves.find((ts) => ts === shelfId || ts.startsWith(`${shelfId} `))
    if (!matched) continue
    if ((task.capturedShelves ?? []).includes(matched)) continue
    state.auditContaminated[`${task.id}::${shelfId}`] = true
  }
}

export function resetStaffStore(): void {
  state = createInitialState()
  resetAlertResolutions()
  resetSpotAuditStore()
}

function mapSlotStatusToAlertType(status: StaffShelfCell["status"]): AlertType {
  if (status === "low") return "Sắp hết"
  if (status === "wrong") return "Sai SKU"
  return "Trống"
}

export const staffStore = {
  getStoreInfo(): StaffStoreInfo {
    return { ...STAFF_STORE }
  },

  listShelves(): readonly StaffShelf[] {
    return STAFF_SHELVES.map((s) => ({ ...s }))
  },

  listShifts(): StaffShiftList {
    return {
      today: STAFF_SHIFTS.today.map(computeDynamicShift),
      week: STAFF_SHIFTS.week.map((s) => ({ ...s })),
    }
  },

  listCapturedShelves(): Readonly<Record<string, boolean>> {
    return { ...state.capturedShelves }
  },

  activeShiftId(shelfId?: string): string | null {
    const today = STAFF_SHIFTS.today
    const open = today.filter((s) => s.status !== "Đã xong")
    if (shelfId) {
      return open.find((s) => parseShelfIds(s.shelves).includes(shelfId))?.id ?? null
    }
    return (open[0] ?? today[0])?.id ?? null
  },

  setPicked(shiftId: string, sku: string, picked: boolean): void {
    const key = `${shiftId}::${sku}`
    if (picked) state.picked[key] = true
    else delete state.picked[key]
  },

  listPicked(shiftId: string): Readonly<Record<string, boolean>> {
    const prefix = `${shiftId}::`
    const out: Record<string, boolean> = {}
    for (const key of Object.keys(state.picked)) {
      if (key.startsWith(prefix)) out[key.slice(prefix.length)] = true
    }
    return out
  },

  listNotifications(): readonly StaffNotification[] {
    return STAFF_NOTIFICATIONS.map((n) => ({ ...n }))
  },

  cellsFor(shelfId: string): StaffShelfCell[] {
    return ensureShelfCells(shelfId).map((c) => ({ ...c }))
  },

  // Lần đầu giữ unchecked; chụp lại mới đổi hết unchecked -> ok
  markShelfCaptured(shelfId: string): void {
    const reshoot = Boolean(state.capturedShelves[shelfId])
    state.capturedShelves[shelfId] = true
    if (!reshoot) return
    const cells = ensureShelfCells(shelfId)
    for (const cell of cells) {
      if (cell.status !== "unchecked") continue
      const full = cell.facing.includes("/") ? cell.facing.split("/")[1] || "4" : "4"
      cell.status = "ok"
      cell.facing = `${full}/${full}`
      cell.conf = 88
    }
  },

  resolveCellWithAction(
    shelf: string,
    pos: string,
    action: AlertResolutionStatus,
    reason?: string,
  ): StaffShelfCell | null {
    const cells = ensureShelfCells(shelf)
    const target = cells.find((c) => c.pos === pos)
    if (!target) return null
    const alertType = mapSlotStatusToAlertType(target.status)

    // Bridge cho store-manager/chain-manager vẫn đọc alert resolutions.
    alertResolutionsStore.recordStaffResolution({
      shelf,
      pos,
      sku: target.sku,
      conf: target.conf,
      facing: target.facing,
      type: alertType,
      action,
      by: STAFF_STORE.staff,
      reason: reason ?? null,
      sourceCaptureId: `cap-${shelf}`,
    })

    const now = new Date()
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
    const key = `${shelf}::${pos}`
    if (action === "Đã châm") {
      markAuditContamination(shelf)
    }
    state.resolvedKeys[key] = true
    state.resolutions[key] = {
      status: action,
      by: STAFF_STORE.staff,
      at: hhmm,
      reason: reason ?? null,
    }
    if (action === "Đã châm" || action === "hệ thống nhận diện sai") {
      const full = target.facing.includes("/") ? target.facing.split("/")[1] || "4" : "4"
      target.status = "ok"
      target.facing = `${full}/${full}`
      target.conf = Math.max(target.conf, 95)
    }
    return { ...target }
  },

  resolveShelfCell(shelf: string, pos: string): StaffShelfCell | null {
    return this.resolveCellWithAction(shelf, pos, "Đã châm")
  },

  recordEarlyAfterPhoto(shelf: string, pos: string): StaffShelfCell | null {
    const cells = ensureShelfCells(shelf)
    const target = cells.find((c) => c.pos === pos)
    if (!target) return null
    const alertType = mapSlotStatusToAlertType(target.status)

    alertResolutionsStore.recordEarlyAfterPhoto({
      shelf,
      pos,
      sku: target.sku,
      conf: target.conf,
      facing: target.facing,
      type: alertType,
      afterCaptureId: `after-${shelf}-${pos}-${Date.now()}`,
      passed: true,
      by: STAFF_STORE.staff,
    })

    const now = new Date()
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
    const key = `${shelf}::${pos}`
    markAuditContamination(shelf)
    mockTaskStore.completeTasksForCell(shelf, pos)
    state.resolvedKeys[key] = true
    state.resolutions[key] = {
      status: "Mở",
      by: STAFF_STORE.staff,
      at: hhmm,
      reason: "Đã sửa/châm và chụp after-photo sớm (chờ Manager xác nhận)",
    }
    const full = target.facing.includes("/") ? target.facing.split("/")[1] || "4" : "4"
    target.status = "ok"
    target.facing = `${full}/${full}`
    target.conf = Math.max(target.conf, 95)
    return { ...target }
  },

  isBackroomReported(shelf: string, pos: string): boolean {
    return state.resolutions[`${shelf}::${pos}`]?.status === "Hết kho"
  },

  listAlerts(): StaffAlert[] {
    return state.alerts.map((a) => ({
      ...a,
      history: a.history.map((h) => ({ ...h })),
    }))
  },

  resolveAlertFor(shelf: string, pos: string): StaffAlert | null {
    const target = state.alerts.find(
      (a) => a.shelf === shelf && a.pos === pos && a.tab === "pending",
    )
    if (!target) return null
    const now = new Date()
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
    const full = target.facing.includes("/") ? target.facing.split("/")[1] || "4" : "4"
    target.tab = "done"
    target.status = "ok"
    target.facing = `${full}/${full}`
    target.pendingApproval = false
    target.time = hhmm
    target.duration = `Đã châm xong lúc ${hhmm}`
    target.history.unshift({ time: hhmm, label: "Đủ", status: "ok" })
    return { ...target, history: target.history.map((h) => ({ ...h })) }
  },

  openTasks(): StaffOpenTask[] {
    const pendingAlerts = state.alerts.filter((a) => a.tab === "pending")
    const tasks: StaffOpenTask[] = pendingAlerts.map((a) => ({
      shelf: a.shelf,
      pos: a.pos,
      sku: a.sku,
      facing: a.facing,
      status: a.status,
      backTo: "s4",
    }))
    const seen = new Set(tasks.map((t) => `${t.shelf}::${t.pos}`))

    for (const shelfId of Object.keys(state.capturedShelves)) {
      if (!state.capturedShelves[shelfId]) continue
      for (const cell of ensureShelfCells(shelfId)) {
        if (cell.status !== "empty" && cell.status !== "wrong") continue
        const key = `${shelfId}::${cell.pos}`
        if (seen.has(key)) continue
        seen.add(key)
        tasks.push({
          shelf: shelfId,
          pos: cell.pos,
          sku: cell.sku,
          facing: cell.facing,
          status: cell.status,
          backTo: "s3",
        })
      }
    }
    return tasks
  },

  recordCapture(input: StaffCapture): StaffCapture {
    const entry: StaffCapture = { ...input }
    state.captures.push(entry)
    return { ...entry }
  },

  listCaptures(): readonly StaffCapture[] {
    return state.captures.map((c) => ({ ...c }))
  },

  submitBackroom(input: StaffBackroomRequest): StaffBackroomRequest {
    const entry: StaffBackroomRequest = { ...input }
    state.backroomRequests.push(entry)
    return { ...entry }
  },

  listBackroomRequests(): readonly StaffBackroomRequest[] {
    return state.backroomRequests.map((r) => ({ ...r }))
  },

  getRefillRun(shiftId?: string, shelfIdsOverride?: readonly string[]): RefillRun {
    const allShifts = [...STAFF_SHIFTS.today, ...STAFF_SHIFTS.week]
    const targetShift = shiftId ? allShifts.find((s) => s.id === shiftId) : undefined
    const scopedShelves = shelfIdsOverride
      ?.map((raw) => {
        const match = STAFF_SHELVES.find(
          (shelf) => raw === shelf.id || raw === shelf.label || raw.startsWith(`${shelf.id} `),
        )
        return match?.id ?? raw
      })
      .filter(Boolean)
    const shelfIds =
      scopedShelves && scopedShelves.length > 0
        ? scopedShelves
        : targetShift
          ? parseShelfIds(targetShift.shelves)
          : Array.from(
              new Set([
                ...STAFF_SHIFTS.today.flatMap((s) => parseShelfIds(s.shelves)),
                ...Object.keys(state.capturedShelves).filter((id) => state.capturedShelves[id]),
              ]),
            )

    for (const id of shelfIds) {
      if (state.capturedShelves[id]) {
        ensureShelfCells(id)
      }
    }

    return buildRefillRun({
      cellsByShelf: state.cellsByShelf,
      shelfIds,
      capturedShelves: state.capturedShelves,
      isCellResolved: (shelf, pos) => Boolean(state.resolvedKeys[`${shelf}::${pos}`]),
    })
  },

  listAssignedTasks(): Task[] {
    return mockTaskStore
      .listTasks()
      .filter((t) => t.employee === STAFF_STORE.staff && t.status === "Đang mở")
      .sort((a, b) => Number(b.priority === "Gấp") - Number(a.priority === "Gấp"))
  },

  completeAssignedTasksForCell(shelfId: string, pos: string): void {
    mockTaskStore.completeTasksForCell(shelfId, pos)
  },

  wasShelfRestockedDuringAudit(taskId: string, shelfId: string): boolean {
    return Boolean(state.auditContaminated[`${taskId}::${shelfId}`])
  },

  listSpotAudits() {
    return spotAuditStore.listOpenForStore(STAFF_STORE.store)
  },

  getSpotAudit(taskId: string) {
    return spotAuditStore.getById(taskId)
  },

  acceptSpotAudit(taskId: string) {
    return spotAuditStore.acceptSpotAudit(taskId, STAFF_STORE.staff)
  },

  markSpotAuditShelfCaptured(taskId: string, shelfId: string) {
    return spotAuditStore.markShelfCaptured(taskId, shelfId)
  },

  completeSpotAudit(taskId: string) {
    return spotAuditStore.completeSpotAudit(taskId)
  },
}
