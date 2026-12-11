import {
  hasOpenTaskForCell,
  type Alert,
  type EmployeeSummary,
  type OsaDayPoint,
  type PlanogramCell,
  type RepeatError,
  type RestockRequest,
  type Schedule,
  type ShelfSlot,
  type ShelfSummary,
  type Shift,
  type Task,
  type TaskPriority,
} from "@retaileye/shared"
import { alertResolutionsStore, resetAlertResolutions } from "@/mock-data/alert-resolutions"
import {
  INITIAL_EMPLOYEES,
  INITIAL_M3_SLOTS_BY_SHELF,
  INITIAL_M7_GRID,
  INITIAL_OSA_7_DAYS,
  INITIAL_REPEAT_ERRORS,
  INITIAL_RESTOCK_REQUESTS,
  INITIAL_SCHEDULES,
  INITIAL_SHELVES,
  INITIAL_SHIFTS,
  INITIAL_SKUS,
  INITIAL_TASKS,
} from "@/mock-data/store-manager/seed"
import { SM_UI } from "@/mock-data/store-manager/ui"

interface StoreManagerState {
  skus: string[]
  employees: EmployeeSummary[]
  shelves: ShelfSummary[]
  osa7Days: OsaDayPoint[]
  m3SlotsByShelf: Record<string, ShelfSlot[]>
  repeatErrors: RepeatError[]
  shifts: Shift[]
  tasks: Task[]
  restockRequests: RestockRequest[]
  m7Grid: PlanogramCell[]
  m7PublishedVersion: number
  schedules: Schedule[]
}

function createInitialState(): StoreManagerState {
  const m3SlotsByShelf: Record<string, ShelfSlot[]> = {}
  for (const [shelfName, slots] of Object.entries(INITIAL_M3_SLOTS_BY_SHELF)) {
    m3SlotsByShelf[shelfName] = slots.map((s) => ({ ...s }))
  }
  return {
    skus: [...INITIAL_SKUS],
    employees: INITIAL_EMPLOYEES.map((e) => ({ ...e })),
    shelves: INITIAL_SHELVES.map((s) => ({ ...s })),
    osa7Days: INITIAL_OSA_7_DAYS.map((p) => ({ ...p })),
    m3SlotsByShelf,
    repeatErrors: INITIAL_REPEAT_ERRORS.map((r) => ({ ...r })),
    shifts: INITIAL_SHIFTS.map((s) => ({ ...s })),
    tasks: INITIAL_TASKS.map((t) => ({ ...t })),
    restockRequests: INITIAL_RESTOCK_REQUESTS.map((r) => ({ ...r })),
    m7Grid: INITIAL_M7_GRID.map((c) => ({ ...c })),
    m7PublishedVersion: 3,
    schedules: INITIAL_SCHEDULES.map((s) => ({ ...s })),
  }
}

let state: StoreManagerState = createInitialState()

export function resetStore(): void {
  state = createInitialState()
  resetAlertResolutions()
}

export const storeManagerStore = {
  listSkus(): readonly string[] {
    return [...state.skus]
  },
  listEmployees(): readonly EmployeeSummary[] {
    return state.employees.map((e) => ({ ...e }))
  },
  listShelves(): readonly ShelfSummary[] {
    return state.shelves.map((s) => ({ ...s }))
  },
  listOsa7Days(): readonly OsaDayPoint[] {
    return state.osa7Days.map((p) => ({ ...p }))
  },
  listAlerts(): readonly Alert[] {
    return alertResolutionsStore.listAlerts()
  },
  dismissAlert(alertId: string, reason: string): Alert | null {
    return alertResolutionsStore.dismissAlert(alertId, {
      by: SM_UI.userTitle,
      reason,
    })
  },
  confirmAlert(alertId: string): {
    alert: Alert
    autoClosed: boolean
    taskCreated: boolean
  } | null {
    const res = alertResolutionsStore.confirmAlert(alertId, {
      by: SM_UI.userTitle,
    })
    if (!res) return null
    if (res.shouldCloseImmediately) {
      return { alert: res.alert, autoClosed: true, taskCreated: false }
    }
    if (hasOpenTaskForCell(state.tasks, res.alert.shelf, res.alert.slot)) {
      return { alert: res.alert, autoClosed: false, taskCreated: false }
    }
    const shelfCode = res.alert.shelf.split(" ")[0] ?? res.alert.shelf
    this.addTask({
      target: `${shelfCode} — ${res.alert.slot} (${res.alert.sku})`,
      employee: state.employees[0]?.name ?? "Nhân viên ca",
      deadline: SM_UI.defaultTaskDeadline,
      priority: "Gấp",
    })
    return { alert: res.alert, autoClosed: false, taskCreated: true }
  },
  overturnAlert(alertId: string, reason: string): Alert | null {
    return alertResolutionsStore.overturnAlert(alertId, {
      by: SM_UI.userTitle,
      reason,
    })
  },
  getSlotsByShelf(): Readonly<Record<string, readonly ShelfSlot[]>> {
    const out: Record<string, readonly ShelfSlot[]> = {}
    for (const [k, v] of Object.entries(state.m3SlotsByShelf)) {
      out[k] = v.map((s) => ({ ...s }))
    }
    return out
  },
  listRepeatErrors(): readonly RepeatError[] {
    return state.repeatErrors.map((r) => ({ ...r }))
  },
  listShifts(): readonly Shift[] {
    return state.shifts.map((s) => ({ ...s }))
  },
  listTasks(): readonly Task[] {
    return state.tasks.map((t) => ({ ...t }))
  },
  addTask(input: {
    target: string
    employee: string
    deadline: string
    priority: TaskPriority
  }): Task {
    const created: Task = {
      id: `t-${Date.now()}`,
      target: input.target,
      employee: input.employee,
      deadline: input.deadline.trim() || SM_UI.defaultTaskDeadline,
      priority: input.priority,
      status: "Đang mở",
    }
    state.tasks = [created, ...state.tasks]
    return { ...created }
  },
  listRestockRequests(): readonly RestockRequest[] {
    return state.restockRequests.map((r) => ({ ...r }))
  },
  submitRestockRequests(): readonly RestockRequest[] {
    state.restockRequests = state.restockRequests.map((r) => ({
      ...r,
      status: "Đã ghi nhận",
    }))
    return this.listRestockRequests()
  },
  getPlanogram(): { publishedVersion: number; grid: readonly PlanogramCell[] } {
    return {
      publishedVersion: state.m7PublishedVersion,
      grid: state.m7Grid.map((c) => ({ ...c })),
    }
  },
  updatePlanogramCell(cell: PlanogramCell): PlanogramCell {
    state.m7Grid = state.m7Grid.map((c) => (c.code === cell.code ? { ...cell } : c))
    return { ...cell }
  },
  publishPlanogram(): number {
    state.m7PublishedVersion += 1
    return state.m7PublishedVersion
  },
  listSchedules(): readonly Schedule[] {
    return state.schedules.map((s) => ({ ...s }))
  },
  addSchedule(input: {
    shelf: string
    start: string
    duration: number
    employee: string
  }): Schedule {
    const start = input.start.trim() || SM_UI.defaultScheduleStart
    const created: Schedule = {
      id: `sc-${Date.now()}`,
      name: `Ca kiểm tra mới (${start})`,
      freq: `Hằng ngày (${SM_UI.today})`,
      shelf: input.shelf,
      start,
      duration: input.duration || SM_UI.defaultScheduleDuration,
      employee: input.employee,
      status: "Hoạt động",
    }
    state.schedules = [created, ...state.schedules]
    return { ...created }
  },
}
