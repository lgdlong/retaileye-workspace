import type {
  AlertResolutionStatus,
  RefillRun,
  SpotAudit,
  StaffAlert,
  StaffBackroomRequest,
  StaffCapture,
  StaffOpenTask,
  StaffShelf,
  StaffShelfCell,
  StaffShiftList,
  StaffStoreInfo,
  Task,
} from "@retaileye/shared"
import { staffStore } from "./staff-store"

export interface CaptureUploadInput {
  shelfId: string
  photoUri: string
  shiftId?: string
}

export interface CaptureUploadResult {
  captureId: string
  shelfId: string
  cells: StaffShelfCell[]
}

export interface RestockVerifyInput {
  shelf: string
  pos: string
  photoUri: string
}

export interface RestockVerifyResult {
  outcome: "ok" | "incomplete" | "unreadable"
  message: string
}

export interface StaffService {
  getStoreInfo: () => Promise<StaffStoreInfo>
  listShelves: () => Promise<readonly StaffShelf[]>
  listShifts: () => Promise<StaffShiftList>
  listCapturedShelves: () => Promise<Readonly<Record<string, boolean>>>
  getShelfCells: (shelfId: string) => Promise<StaffShelfCell[]>
  listAlerts: () => Promise<StaffAlert[]>
  listOpenTasks: () => Promise<StaffOpenTask[]>
  listAssignedTasks: () => Promise<Task[]>
  getRefillRun: (shiftId?: string, shelfIds?: readonly string[]) => Promise<RefillRun>
  uploadShelfCapture: (input: CaptureUploadInput) => Promise<CaptureUploadResult>
  verifyRestockPhoto: (input: RestockVerifyInput) => Promise<RestockVerifyResult>
  resolveCellWithAction: (input: {
    shelf: string
    pos: string
    action: AlertResolutionStatus
    reason?: string
  }) => Promise<StaffShelfCell | null>
  submitBackroomRequest: (input: StaffBackroomRequest) => Promise<StaffBackroomRequest>
  listSpotAudits: () => Promise<SpotAudit[]>
  acceptSpotAudit: (
    taskId: string,
  ) => Promise<{ ok: true; task: SpotAudit } | { ok: false; reason: string }>
  markSpotAuditShelfCaptured: (taskId: string, shelfId: string) => Promise<SpotAudit | null>
  completeSpotAudit: (
    taskId: string,
  ) => Promise<{ ok: true; task: SpotAudit } | { ok: false; reason: string }>
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Helper to build multipart FormData when switching from mock to real backend API.
 */
export function buildImageUploadFormData(
  fields: Record<string, string | undefined>,
  photoUri: string,
  fileFieldName = "photo",
): FormData {
  const form = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) {
      form.append(key, value)
    }
  }
  form.append(fileFieldName, {
    uri: photoUri,
    name: `capture-${Date.now()}.jpg`,
    type: "image/jpeg",
  } as unknown as Blob)
  return form
}

/**
 * Mock StaffService mirroring web store behavior with realistic async latency.
 * Swap this implementation with apiClient calls once backend endpoints are ready.
 */
export const staffService: StaffService = {
  async getStoreInfo() {
    await wait(80)
    return staffStore.getStoreInfo()
  },

  async listShelves() {
    await wait(80)
    return staffStore.listShelves()
  },

  async listShifts() {
    await wait(160)
    return staffStore.listShifts()
  },

  async listCapturedShelves() {
    await wait(60)
    return staffStore.listCapturedShelves()
  },

  async getShelfCells(shelfId: string) {
    await wait(180)
    return staffStore.cellsFor(shelfId)
  },

  async listAlerts() {
    await wait(140)
    return staffStore.listAlerts()
  },

  async listOpenTasks() {
    await wait(120)
    return staffStore.openTasks()
  },

  async listAssignedTasks() {
    await wait(120)
    return staffStore.listAssignedTasks()
  },

  async getRefillRun(shiftId?: string, shelfIds?: readonly string[]) {
    await wait(120)
    return staffStore.getRefillRun(shiftId, shelfIds)
  },

  async uploadShelfCapture(input: CaptureUploadInput) {
    await wait(450)
    const entry: StaffCapture = {
      shelf: input.shelfId,
      photoDataUrl: input.photoUri,
    }
    staffStore.recordCapture(entry)
    staffStore.markShelfCaptured(input.shelfId)
    return {
      captureId: input.shelfId,
      shelfId: input.shelfId,
      cells: staffStore.cellsFor(input.shelfId),
    }
  },

  async verifyRestockPhoto(input: RestockVerifyInput) {
    await wait(450)
    staffStore.resolveShelfCell(input.shelf, input.pos)
    staffStore.completeAssignedTasksForCell(input.shelf, input.pos)
    staffStore.resolveAlertFor(input.shelf, input.pos)
    return {
      outcome: "ok",
      message: `${input.pos} đã đạt chuẩn`,
    }
  },

  async resolveCellWithAction(input) {
    await wait(160)
    const cell = staffStore.resolveCellWithAction(
      input.shelf,
      input.pos,
      input.action,
      input.reason,
    )
    if (input.action === "Đã châm" || input.action === "hệ thống nhận diện sai") {
      staffStore.resolveAlertFor(input.shelf, input.pos)
    }
    return cell
  },

  async submitBackroomRequest(input: StaffBackroomRequest) {
    await wait(250)
    return staffStore.submitBackroom(input)
  },

  async listSpotAudits() {
    await wait(120)
    return staffStore.listSpotAudits()
  },

  async acceptSpotAudit(taskId: string) {
    await wait(160)
    return staffStore.acceptSpotAudit(taskId)
  },

  async markSpotAuditShelfCaptured(taskId: string, shelfId: string) {
    await wait(80)
    return staffStore.markSpotAuditShelfCaptured(taskId, shelfId)
  },

  async completeSpotAudit(taskId: string) {
    await wait(160)
    return staffStore.completeSpotAudit(taskId)
  },
}
