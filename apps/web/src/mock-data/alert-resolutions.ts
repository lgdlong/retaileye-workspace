import {
  isLowConfidence,
  type Alert,
  type AlertResolutionStatus,
  type AlertType,
  type ManagerAlertUpdate,
} from "@retaileye/shared"
import { INITIAL_ALERTS } from "./store-manager/seed"

export const ALERT_RESOLUTIONS_QUERY_KEY = ["alert-resolutions"] as const

function currentHhmm(): string {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
}

export function shelfMatches(alertShelf: string, staffShelf: string): boolean {
  if (alertShelf === staffShelf) return true
  return alertShelf.startsWith(`${staffShelf} `) || staffShelf.startsWith(`${alertShelf} `)
}

function slotIndexFromPos(pos: string): number {
  const match = pos.match(/H(\d+)·C(\d+)/)
  if (!match) return 0
  const row = Math.max(1, Number(match[1])) - 1
  const col = Math.max(1, Number(match[2])) - 1
  return Math.min(11, Math.max(0, row * 4 + col))
}

let alertsState: Alert[] = INITIAL_ALERTS.map((a) => ({ ...a }))

export function resetAlertResolutions(): void {
  alertsState = INITIAL_ALERTS.map((a) => ({ ...a }))
}

export const alertResolutionsStore = {
  listAlerts(): Alert[] {
    return alertsState.map((a) => ({ ...a }))
  },

  recordStaffResolution(input: {
    shelf: string
    pos: string
    sku: string
    conf: number
    facing?: string
    type?: AlertType
    action: AlertResolutionStatus
    by: string
    reason?: string | null
    sourceCaptureId?: string | null
  }): Alert {
    const now = currentHhmm()
    const existing = alertsState.find(
      (a) => shelfMatches(a.shelf, input.shelf) && a.slot === input.pos,
    )
    if (existing) {
      existing.resolutionStatus = input.action
      existing.resolvedBy = input.by
      existing.resolvedAt = now
      existing.resolutionReason = input.reason ?? null
      existing.sourceCaptureId = input.sourceCaptureId ?? existing.sourceCaptureId ?? null
      return { ...existing }
    }

    const created: Alert = {
      id: `al-staff-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      shelf: input.shelf,
      slot: input.pos,
      slotIdx: slotIndexFromPos(input.pos),
      sku: input.sku,
      type: input.type ?? "Trống",
      reviewStatus: isLowConfidence(input.conf) ? "pending_review" : "auto_confirmed",
      resolutionStatus: input.action,
      resolvedBy: input.by,
      resolvedAt: now,
      resolutionReason: input.reason ?? null,
      sourceCaptureId: input.sourceCaptureId ?? null,
      afterCaptureId: null,
      afterCapturePassed: null,
      confidence: input.conf,
      facing: input.facing ?? "0/4",
      time: now,
      note: input.reason?.trim() || "Nhân viên ghi nhận tại kệ.",
    }
    alertsState = [created, ...alertsState]
    return { ...created }
  },

  recordEarlyAfterPhoto(input: {
    shelf: string
    pos: string
    sku: string
    conf: number
    facing?: string
    type?: AlertType
    afterCaptureId: string
    passed: boolean
    by: string
  }): Alert {
    const now = currentHhmm()
    const existing = alertsState.find(
      (a) => shelfMatches(a.shelf, input.shelf) && a.slot === input.pos,
    )
    if (existing) {
      existing.afterCaptureId = input.afterCaptureId
      existing.afterCapturePassed = input.passed
      existing.resolvedBy = input.by
      existing.resolvedAt = now
      return { ...existing }
    }

    const created: Alert = {
      id: `al-early-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      shelf: input.shelf,
      slot: input.pos,
      slotIdx: slotIndexFromPos(input.pos),
      sku: input.sku,
      type: input.type ?? "Trống",
      reviewStatus: "pending_review",
      resolutionStatus: "Mở",
      resolvedBy: input.by,
      resolvedAt: now,
      resolutionReason: null,
      sourceCaptureId: `cap-${input.shelf}`,
      afterCaptureId: input.afterCaptureId,
      afterCapturePassed: input.passed,
      confidence: input.conf,
      facing: input.facing ?? "0/4",
      time: now,
      note: "Nhân viên đã sửa/châm và chụp after-photo sớm (chờ Manager xác nhận).",
    }
    alertsState = [created, ...alertsState]
    return { ...created }
  },

  acceptAlert(alertId: string, input: { by: string }): { alert: Alert; closed: boolean } | null {
    const target = alertsState.find((a) => a.id === alertId)
    if (!target) return null
    target.reviewStatus = "confirmed"
    target.resolvedBy = input.by
    target.resolvedAt = currentHhmm()
    if (target.afterCapturePassed) {
      target.resolutionStatus = "Đã châm"
      return { alert: { ...target }, closed: true }
    }
    return { alert: { ...target }, closed: false }
  },

  updateAlert(alertId: string, input: { by: string } & ManagerAlertUpdate): Alert | null {
    const target = alertsState.find((a) => a.id === alertId)
    if (!target) return null
    target.type = input.type
    target.resolutionStatus = input.resolutionStatus
    target.reviewStatus = input.resolutionStatus === "Bỏ qua" ? "dismissed" : "confirmed"
    target.resolvedBy = input.by
    target.resolvedAt = currentHhmm()
    target.resolutionReason = input.reason?.trim() || null
    return { ...target }
  },

  dismissAlert(alertId: string, input: { by: string; reason: string }): Alert | null {
    const target = alertsState.find((a) => a.id === alertId)
    if (!target) return null
    target.reviewStatus = "dismissed"
    target.resolutionStatus = "Bỏ qua"
    target.resolvedBy = input.by
    target.resolvedAt = currentHhmm()
    target.resolutionReason = input.reason
    return { ...target }
  },

  listDismissedAlerts(): Alert[] {
    return alertsState
      .filter((a) => a.reviewStatus === "dismissed" || a.resolutionStatus === "Bỏ qua")
      .map((a) => ({ ...a }))
  },

  overturnAlert(alertId: string, input: { by: string; reason: string }): Alert | null {
    const target = alertsState.find((a) => a.id === alertId)
    if (!target) return null
    target.resolutionStatus = "Lật lại"
    target.resolvedBy = input.by
    target.resolvedAt = currentHhmm()
    target.resolutionReason = input.reason
    return { ...target }
  },
}
