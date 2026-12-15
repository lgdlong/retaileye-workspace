import {
  acceptTask,
  type AlertResolutionStatus,
  parseTaskCell,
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
  type Task,
} from "@retaileye/shared"
import {
  STAFF_ALERTS,
  STAFF_ASSIGNED_TASKS,
  STAFF_BASE_CELLS,
  STAFF_PLANOGRAM_VARIANTS,
  STAFF_SHELVES,
  STAFF_SHIFTS,
  STAFF_SPOT_AUDITS,
  STAFF_STORE,
} from "./staff-seed"

interface StaffState {
  cellsByShelf: Record<string, StaffShelfCell[]>
  capturedShelves: Record<string, boolean>
  auditContaminated: Record<string, boolean>
  assignedTasks: Task[]
  resolvedKeys: Record<string, boolean>
  resolutions: Record<
    string,
    { status: AlertResolutionStatus; by: string; at: string; reason: string | null }
  >
  alerts: StaffAlert[]
  backroomRequests: StaffBackroomRequest[]
  captures: StaffCapture[]
  spotAudits: SpotAudit[]
  // shortcut: tick chỉ sống trong RAM của mock store; thay bằng API khi có backend
  picked: Record<string, boolean>
}

function createInitialState(): StaffState {
  return {
    cellsByShelf: {},
    capturedShelves: {},
    auditContaminated: {},
    assignedTasks: STAFF_ASSIGNED_TASKS.map((t) => ({ ...t })),
    resolvedKeys: {},
    resolutions: {},
    alerts: STAFF_ALERTS.map((a) => ({
      ...a,
      history: a.history.map((h) => ({ ...h })),
    })),
    backroomRequests: [],
    captures: [],
    picked: {},
    spotAudits: STAFF_SPOT_AUDITS.map((t) => ({
      ...t,
      shelves: t.shelves ? [...t.shelves] : [],
      capturedShelves: t.capturedShelves ? [...t.capturedShelves] : [],
    })),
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
  for (const task of state.spotAudits) {
    if (task.status !== "Đã nhận" || task.assignee !== STAFF_STORE.staff) continue
    const targetShelves = task.shelves.length > 0 ? task.shelves : [task.shelf]
    const matched = targetShelves.find((ts) => ts === shelfId || ts.startsWith(`${shelfId} `))
    if (!matched) continue
    if ((task.capturedShelves ?? []).includes(matched)) continue
    state.auditContaminated[`${task.id}::${shelfId}`] = true
  }
}

function completeTasksForCell(shelfId: string, pos: string): void {
  state.assignedTasks = state.assignedTasks.map((task) => {
    if (task.status !== "Đang mở") return task
    const cell = parseTaskCell(task)
    return cell?.shelfId === shelfId && cell.pos === pos ? { ...task, status: "Hoàn thành" } : task
  })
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
    const now = new Date()
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
    const key = `${shelf}::${pos}`
    markAuditContamination(shelf)
    completeTasksForCell(shelf, pos)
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

  submitBackroom(input: StaffBackroomRequest): StaffBackroomRequest {
    const entry: StaffBackroomRequest = { ...input }
    state.backroomRequests.push(entry)
    return { ...entry }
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
    return state.assignedTasks
      .filter((t) => t.employee === STAFF_STORE.staff && t.status === "Đang mở")
      .sort((a, b) => Number(b.priority === "Gấp") - Number(a.priority === "Gấp"))
      .map((t) => ({ ...t }))
  },

  completeAssignedTasksForCell(shelfId: string, pos: string): void {
    completeTasksForCell(shelfId, pos)
  },

  wasShelfRestockedDuringAudit(taskId: string, shelfId: string): boolean {
    return Boolean(state.auditContaminated[`${taskId}::${shelfId}`])
  },

  listSpotAudits(): SpotAudit[] {
    state.spotAudits = state.spotAudits.map((task) => deriveExpiry(task, new Date()))
    return state.spotAudits.map((t) => ({
      ...t,
      shelves: t.shelves ? [...t.shelves] : [],
      capturedShelves: t.capturedShelves ? [...t.capturedShelves] : [],
    }))
  },

  acceptSpotAudit(taskId: string): { ok: true; task: SpotAudit } | { ok: false; reason: string } {
    const idx = state.spotAudits.findIndex((t) => t.id === taskId)
    if (idx < 0) return { ok: false, reason: "Không tìm thấy nhiệm vụ" }
    const current = deriveExpiry(state.spotAudits[idx], new Date())
    const now = new Date()
    const res = acceptTask(current, STAFF_STORE.staff, now)
    if (!res.ok) {
      state.spotAudits[idx] = current
      return res
    }
    state.spotAudits[idx] = res.task
    return res
  },

  markSpotAuditShelfCaptured(taskId: string, shelfId: string): SpotAudit | null {
    const idx = state.spotAudits.findIndex((t) => t.id === taskId)
    if (idx < 0) return null
    const current = state.spotAudits[idx]
    const targetShelves =
      current.shelves && current.shelves.length > 0 ? current.shelves : [current.shelf]
    const matched = targetShelves.find((ts) => ts === shelfId || ts.startsWith(`${shelfId} `))
    if (!matched) return current
    const prevCaptured = current.capturedShelves ?? []
    const nextCaptured = prevCaptured.includes(matched) ? prevCaptured : [...prevCaptured, matched]
    const updated: SpotAudit = { ...current, capturedShelves: nextCaptured }
    state.spotAudits[idx] = updated
    return { ...updated }
  },

  completeSpotAudit(taskId: string): { ok: true; task: SpotAudit } | { ok: false; reason: string } {
    const idx = state.spotAudits.findIndex((t) => t.id === taskId)
    if (idx < 0) return { ok: false, reason: "Không tìm thấy nhiệm vụ" }
    const now = new Date()
    const res = completeTask(state.spotAudits[idx], now)
    if (!res.ok) return res
    state.spotAudits[idx] = res.task
    return res
  },
}
