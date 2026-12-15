import type { AlertResolutionStatus, StaffBackroomRequest, StaffCapture } from "@retaileye/shared"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ALERT_RESOLUTIONS_QUERY_KEY } from "@/mock-data/alert-resolutions"
import { SPOT_AUDIT_QUERY_KEY } from "@/mock-data/spot-audit"
import { staffKeys } from "./keys"
import { type CaptureUploadInput, type RestockVerifyInput, staffService } from "./staff-service"
import { staffStore } from "./staff-store"

export function useCaptureShelfMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: StaffCapture) => {
      staffStore.markShelfCaptured(input.shelf)
      return staffStore.recordCapture(input)
    },
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.shifts() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.shell() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.shelfCells(variables.shelf) })
      void queryClient.invalidateQueries({ queryKey: staffKeys.openTasks() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.assignedTasks() })
      void queryClient.invalidateQueries({ queryKey: [...staffKeys.all, "refill-run"] })
      void queryClient.invalidateQueries({ queryKey: SPOT_AUDIT_QUERY_KEY })
    },
  })
}

export function useUploadShelfCaptureMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CaptureUploadInput) => staffService.uploadShelfCapture(input),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.shifts() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.shell() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.capturedShelves() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.shelfCells(result.shelfId) })
      void queryClient.invalidateQueries({ queryKey: staffKeys.openTasks() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.assignedTasks() })
      void queryClient.invalidateQueries({ queryKey: [...staffKeys.all, "refill-run"] })
      void queryClient.invalidateQueries({ queryKey: SPOT_AUDIT_QUERY_KEY })
    },
  })
}

export function useVerifyRestockPhotoMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: RestockVerifyInput) => staffService.verifyRestockPhoto(input),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.shifts() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.shelfCells(variables.shelf) })
      void queryClient.invalidateQueries({ queryKey: staffKeys.alerts() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.openTasks() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.assignedTasks() })
      void queryClient.invalidateQueries({ queryKey: [...staffKeys.all, "refill-run"] })
      void queryClient.invalidateQueries({ queryKey: ALERT_RESOLUTIONS_QUERY_KEY })
    },
  })
}

export function useResolveCellMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { shelf: string; pos: string }) => {
      const cell = staffStore.resolveShelfCell(input.shelf, input.pos)
      const alert = staffStore.resolveAlertFor(input.shelf, input.pos)
      return { cell, alert }
    },
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.shelfCells(variables.shelf) })
      void queryClient.invalidateQueries({ queryKey: staffKeys.alerts() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.openTasks() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.assignedTasks() })
      void queryClient.invalidateQueries({ queryKey: [...staffKeys.all, "refill-run"] })
      void queryClient.invalidateQueries({ queryKey: ALERT_RESOLUTIONS_QUERY_KEY })
    },
  })
}

export function useResolveCellWithActionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      shelf: string
      pos: string
      action: AlertResolutionStatus
      reason?: string
    }) => {
      const cell = staffStore.resolveCellWithAction(
        input.shelf,
        input.pos,
        input.action,
        input.reason,
      )
      const alert =
        input.action === "Đã châm" || input.action === "hệ thống nhận diện sai"
          ? staffStore.resolveAlertFor(input.shelf, input.pos)
          : null
      return { cell, alert }
    },
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.shelfCells(variables.shelf) })
      void queryClient.invalidateQueries({ queryKey: staffKeys.alerts() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.openTasks() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.assignedTasks() })
      void queryClient.invalidateQueries({ queryKey: [...staffKeys.all, "refill-run"] })
      void queryClient.invalidateQueries({ queryKey: ALERT_RESOLUTIONS_QUERY_KEY })
    },
  })
}

export function useRecordEarlyAfterPhotoMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { shelf: string; pos: string }) =>
      staffStore.recordEarlyAfterPhoto(input.shelf, input.pos),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.shelfCells(variables.shelf) })
      void queryClient.invalidateQueries({ queryKey: ALERT_RESOLUTIONS_QUERY_KEY })
    },
  })
}

export function useSubmitBackroomMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: StaffBackroomRequest) => staffStore.submitBackroom(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.all })
    },
  })
}

export function useAcceptSpotAuditMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (taskId: string) => staffStore.acceptSpotAudit(taskId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: SPOT_AUDIT_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: ["chain-manager"] })
    },
  })
}

export function useMarkSpotAuditShelfMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { taskId: string; shelfId: string }) =>
      staffStore.markSpotAuditShelfCaptured(input.taskId, input.shelfId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: SPOT_AUDIT_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: ["chain-manager"] })
    },
  })
}

export function useCompleteSpotAuditMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (taskId: string) => staffStore.completeSpotAudit(taskId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: SPOT_AUDIT_QUERY_KEY })
      void queryClient.invalidateQueries({ queryKey: ["chain-manager"] })
    },
  })
}
