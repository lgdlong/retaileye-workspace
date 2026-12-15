import type { ManagerAlertUpdate, PlanogramCell, TaskPriority } from "@retaileye/shared"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ALERT_RESOLUTIONS_QUERY_KEY } from "@/mock-data/alert-resolutions"
import { storeManagerKeys } from "./keys"
import { storeManagerStore } from "./store"

export function useAcceptAlertMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (alertId: string) => storeManagerStore.acceptAlert(alertId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.alerts() })
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.overview() })
      void queryClient.invalidateQueries({ queryKey: ALERT_RESOLUTIONS_QUERY_KEY })
    },
  })
}

export function useUpdateAlertMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { alertId: string } & ManagerAlertUpdate) => {
      const { alertId, ...update } = input
      return storeManagerStore.updateAlert(alertId, update)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.alerts() })
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.overview() })
      void queryClient.invalidateQueries({ queryKey: ALERT_RESOLUTIONS_QUERY_KEY })
    },
  })
}

export function useDismissAlertMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { alertId: string; reason: string }) =>
      storeManagerStore.dismissAlert(input.alertId, input.reason),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.alerts() })
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.overview() })
      void queryClient.invalidateQueries({ queryKey: ALERT_RESOLUTIONS_QUERY_KEY })
    },
  })
}

export function useOverturnAlertMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { alertId: string; reason: string }) =>
      storeManagerStore.overturnAlert(input.alertId, input.reason),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.alerts() })
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.overview() })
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
      note?: string
      alertId?: string
      shelf?: string
      slot?: string
    }) => storeManagerStore.addTask(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.tasks() })
      void queryClient.invalidateQueries({ queryKey: storeManagerKeys.alerts() })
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
