import type { PlanogramCell, TaskPriority } from "@retaileye/shared"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { storeManagerKeys } from "./keys"
import { storeManagerStore } from "./store"

export function useConfirmAlertMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (alertId: string) => storeManagerStore.confirmAlert(alertId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.alerts() })
    },
  })
}

export function useDismissAlertMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (alertId: string) => {
      storeManagerStore.dismissAlert(alertId)
      return alertId
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.alerts() })
    },
  })
}

export function useAddTaskMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      target: string
      employee: string
      deadline: string
      priority: TaskPriority
    }) => storeManagerStore.addTask(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.tasks() })
    },
  })
}

export function useSubmitRestockMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => storeManagerStore.submitRestockRequests(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.restock() })
    },
  })
}

export function useUpdatePlanogramCellMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (cell: PlanogramCell) => storeManagerStore.updatePlanogramCell(cell),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.planogram() })
    },
  })
}

export function usePublishPlanogramMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => storeManagerStore.publishPlanogram(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.planogram() })
    },
  })
}

export function useAddScheduleMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      shelf: string
      start: string
      duration: number
      employee: string
    }) => storeManagerStore.addSchedule(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.schedules() })
    },
  })
}
