import type { StaffBackroomRequest, StaffCapture } from "@retaileye/shared"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { staffKeys } from "./keys"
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
      void queryClient.invalidateQueries({ queryKey: [...staffKeys.all, "refill-run"] })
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
