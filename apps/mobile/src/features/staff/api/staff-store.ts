import {
  acceptTask,
  type AlertResolutionStatus,
  buildRefillRun,
  completeTask,
  deriveExpiry,
  parseShelfIds,
  type RefillRun,
  type SpotAudit,
  type StaffAlert,
  type StaffBackroomRequest,
  type StaffCapture,
  type StaffOpenTask,
  type StaffShelf,
  type StaffShelfCell,
  type StaffShift,
  type StaffShiftList,
  type StaffStoreInfo,
} from "@retaileye/shared"
import {
  STAFF_ALERTS,
  STAFF_BASE_CELLS,
  STAFF_PLANOGRAM_VARIANTS,
  STAFF_SHELVES,
  STAFF_SHIFTS,
  STAFF_STORE,
} from "./staff-seed"

interface StaffState {
  cellsByShelf: Record<string, StaffShelfCell[]>
  capturedShelves: Record<string, boolean>
  alerts: StaffAlert[]
  backroomRequests: StaffBackroomRequest[]
  captures: StaffCapture[]
}

function createInitialState(): StaffState {
  return {
    cellsByShelf: {},
    capturedShelves: {},
    alerts: STAFF_ALERTS.map((a) => ({
      ...a,
      history: a.history.map((h) => ({ ...h })),
    })),
    backroomRequests: [],
    captures: [],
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
      } else if (!cell.facing.includes("/")) {
        cell.facing = `${full}/${full}`
        cell.conf = 92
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

export function resetStaffStore(): void {
  state = createInitialState()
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

  cellsFor(shelfId: string): StaffShelfCell[] {
    return ensureShelfCells(shelfId).map((c) => ({ ...c }))
  },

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
    const now = new Date()
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
    const key = `${shelf}::${pos}`
    state.resolvedKeys[key] = true
    state.resolutions[key] = {
      status: action,
      by: STAFF_STORE.staff,
      at: hhmm,
      reason: reason ?? null,
    }
    if (action === "Đã châm" || action === "Máy đọc sai") {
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
    const now = new Date()
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
    const key = `${shelf}::${pos}`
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

  addToRefillRun(shelf: string, _pos: string): void {
    state.capturedShelves[shelf] = true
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
    target.tab = "done"
    target.status = "ok"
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

  submitBackroom(input: StaffBackroomRequest): StaffBackroomRequest {
    const entry: StaffBackroomRequest = { ...input }
    state.backroomRequests.push(entry)
    return { ...entry }
  },
}
