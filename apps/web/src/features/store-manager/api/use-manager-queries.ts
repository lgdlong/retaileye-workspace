import { useQuery } from "@tanstack/react-query"
import { storeManagerKeys } from "./keys"
import { storeManagerStore } from "./store"

export function useManagerOverviewQuery() {
  return useQuery({
    queryKey: storeManagerKeys.overview(),
    queryFn: () => ({
      shelves: storeManagerStore.listShelves(),
      osa7Days: storeManagerStore.listOsa7Days(),
    }),
  })
}

export function useManagerAlertsQuery() {
  return useQuery({
    queryKey: storeManagerKeys.alerts(),
    queryFn: () => storeManagerStore.listAlerts(),
  })
}

export function useShelfAnalysisQuery() {
  return useQuery({
    queryKey: storeManagerKeys.shelfAnalysis(),
    queryFn: () => ({
      slotsByShelf: storeManagerStore.getSlotsByShelf(),
      repeatErrors: storeManagerStore.listRepeatErrors(),
    }),
  })
}

export function useShiftsQuery() {
  return useQuery({
    queryKey: storeManagerKeys.shifts(),
    queryFn: () => storeManagerStore.listShifts(),
  })
}

export function useTasksQuery() {
  return useQuery({
    queryKey: storeManagerKeys.tasks(),
    queryFn: () => storeManagerStore.listTasks(),
  })
}

export function useEmployeesQuery() {
  return useQuery({
    queryKey: storeManagerKeys.employees(),
    queryFn: () => storeManagerStore.listEmployees(),
  })
}

export function useRestockQuery() {
  return useQuery({
    queryKey: storeManagerKeys.restock(),
    queryFn: () => storeManagerStore.listRestockRequests(),
  })
}

export function usePlanogramQuery() {
  return useQuery({
    queryKey: storeManagerKeys.planogram(),
    queryFn: () => ({
      ...storeManagerStore.getPlanogram(),
      skus: storeManagerStore.listSkus(),
    }),
  })
}

export function useSchedulesQuery() {
  return useQuery({
    queryKey: storeManagerKeys.schedules(),
    queryFn: () => storeManagerStore.listSchedules(),
  })
}
