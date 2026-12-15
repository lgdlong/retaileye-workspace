import type { AlertResolutionStatus, StaffBackroomRequest } from "@retaileye/shared"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { staffKeys } from "./keys"
import { type CaptureUploadInput, type RestockVerifyInput, staffService } from "./staff-service"

export function useUploadShelfCaptureMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CaptureUploadInput) => staffService.uploadShelfCapture(input),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.shifts() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.capturedShelves() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.shelfCells(result.shelfId) })
      void queryClient.invalidateQueries({ queryKey: staffKeys.openTasks() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.assignedTasks() })
      void queryClient.invalidateQueries({ queryKey: [...staffKeys.all, "refill-run"] })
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
    },
  })
}

export function useResolveCellWithActionMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: {
      shelf: string
      pos: string
      action: AlertResolutionStatus
      reason?: string
    }) => staffService.resolveCellWithAction(input),
    onSuccess: (_result, variables) => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.shelfCells(variables.shelf) })
      void queryClient.invalidateQueries({ queryKey: staffKeys.alerts() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.openTasks() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.assignedTasks() })
      void queryClient.invalidateQueries({ queryKey: [...staffKeys.all, "refill-run"] })
    },
  })
}

export function useSubmitBackroomMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: StaffBackroomRequest) => staffService.submitBackroomRequest(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.alerts() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.openTasks() })
      void queryClient.invalidateQueries({ queryKey: staffKeys.assignedTasks() })
      void queryClient.invalidateQueries({ queryKey: [...staffKeys.all, "refill-run"] })
    },
  })
}

export function useAcceptSpotAuditMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (taskId: string) => staffService.acceptSpotAudit(taskId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.spotAudits() })
    },
  })
}

export function useMarkSpotAuditShelfMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: { taskId: string; shelfId: string }) =>
      staffService.markSpotAuditShelfCaptured(input.taskId, input.shelfId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.spotAudits() })
    },
  })
}

export function useCompleteSpotAuditMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (taskId: string) => staffService.completeSpotAudit(taskId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: staffKeys.spotAudits() })
    },
  })
}
