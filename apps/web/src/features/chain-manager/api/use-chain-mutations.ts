import { useMutation, useQueryClient } from "@tanstack/react-query"
import { chainManagerStore } from "./chain-store"
import { chainManagerKeys } from "./keys"

export function useSaveTargetsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { osa: number; coverage: number; dismissal: number }) =>
      chainManagerStore.saveTargets(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: chainManagerKeys.all })
    },
  })
}

export function useSendSpotAuditMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      storeId: string
      shelves: string[]
      timeSlot: string
      deadline: string
      note?: string
    }) => chainManagerStore.sendSpotAudit(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: chainManagerKeys.spotAudit() })
      void queryClient.invalidateQueries({ queryKey: chainManagerKeys.shell() })
    },
  })
}

export function useAddPeakWindowMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (windowValue: string) => chainManagerStore.addPeakWindow(windowValue),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: chainManagerKeys.spotAudit() })
    },
  })
}

export function useRemovePeakWindowMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (windowValue: string) => chainManagerStore.removePeakWindow(windowValue),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: chainManagerKeys.spotAudit() })
    },
  })
}

export function useSaveRandomConfigMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      openHour: string
      closeHour: string
      photosPerWeek: number
      minDuration: number
    }) => chainManagerStore.saveRandomConfig(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: chainManagerKeys.spotAudit() })
    },
  })
}

export function useMarkMismatchMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (photoId: string) => chainManagerStore.markMismatch(photoId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: chainManagerKeys.quality() })
    },
  })
}
