import { useQuery } from "@tanstack/react-query"
import { deriveCoverageStats, deriveOverviewUi, SM_UI } from "@/mock-data/store-manager/ui"
import { storeManagerKeys } from "./keys"
import { storeManagerStore } from "./store"

function getOverviewPayload() {
  const shelves = storeManagerStore.listShelves()
  const osa7Days = storeManagerStore.listOsa7Days()
  const shifts = storeManagerStore.listShifts()
  return {
    shelves,
    osa7Days,
    ui: deriveOverviewUi(shelves, osa7Days, shifts),
    storeName: SM_UI.storeName,
    defaultLastUpdated: SM_UI.defaultLastUpdated,
    refreshToast: SM_UI.refreshToast,
  }
}

function getAlertsPayload() {
  return {
    alerts: storeManagerStore.listAlerts(),
    defaultAlertId: SM_UI.defaultAlertId,
    defaultPlanogramVersion: SM_UI.defaultPlanogramVersion,
    planogramVersions: SM_UI.planogramVersions,
    today: SM_UI.today,
    shell: {
      brandSubtitle: SM_UI.brandSubtitle,
      footerText: SM_UI.footerText,
      userInitial: SM_UI.userInitial,
      userTitle: SM_UI.userTitle,
    },
  }
}

function getShelfAnalysisPayload() {
  return {
    slotsByShelf: storeManagerStore.getSlotsByShelf(),
    repeatErrors: storeManagerStore.listRepeatErrors(),
    shelves: SM_UI.shelfNames,
    defaultShelf: SM_UI.defaultShelfAnalysisShelf,
    defaultSlot: SM_UI.defaultShelfAnalysisSlot,
    avgResponseTime: SM_UI.avgResponseTime,
  }
}

function getShiftsPayload() {
  return {
    shifts: storeManagerStore.listShifts(),
    coverage: deriveCoverageStats(storeManagerStore.listShelves()),
    today: SM_UI.today,
    heading: SM_UI.shiftsHeading,
  }
}

function getTasksPayload() {
  return {
    tasks: storeManagerStore.listTasks(),
    defaultTarget: SM_UI.defaultTaskTarget,
    defaultTargetShelf: SM_UI.defaultTaskTargetShelf,
    defaultDeadline: SM_UI.defaultTaskDeadline,
  }
}

function getRestockPayload() {
  return {
    requests: storeManagerStore.listRestockRequests(),
    heading: SM_UI.restockHeading,
  }
}

function getPlanogramPayload() {
  return {
    ...storeManagerStore.getPlanogram(),
    skus: storeManagerStore.listSkus(),
    shelves: SM_UI.shelfNames,
    defaultShelf: SM_UI.defaultPlanogramShelf,
    defaultSlot: SM_UI.defaultPlanogramSlot,
  }
}

function getSchedulesPayload() {
  return {
    schedules: storeManagerStore.listSchedules(),
    shelfOptions: SM_UI.scheduleShelfOptions,
    defaultShelf: SM_UI.defaultScheduleShelf,
    defaultStart: SM_UI.defaultScheduleStart,
    defaultDuration: SM_UI.defaultScheduleDuration,
    heading: SM_UI.schedulesHeading,
  }
}

export function useManagerOverviewQuery() {
  return useQuery({
    queryKey: storeManagerKeys.overview(),
    queryFn: getOverviewPayload,
    initialData: getOverviewPayload,
  })
}

export function useManagerAlertsQuery() {
  return useQuery({
    queryKey: storeManagerKeys.alerts(),
    queryFn: getAlertsPayload,
    initialData: getAlertsPayload,
  })
}

export function useShelfAnalysisQuery() {
  return useQuery({
    queryKey: storeManagerKeys.shelfAnalysis(),
    queryFn: getShelfAnalysisPayload,
    initialData: getShelfAnalysisPayload,
  })
}

export function useShiftsQuery() {
  return useQuery({
    queryKey: storeManagerKeys.shifts(),
    queryFn: getShiftsPayload,
    initialData: getShiftsPayload,
  })
}

export function useTasksQuery() {
  return useQuery({
    queryKey: storeManagerKeys.tasks(),
    queryFn: getTasksPayload,
    initialData: getTasksPayload,
  })
}

export function useEmployeesQuery() {
  return useQuery({
    queryKey: storeManagerKeys.employees(),
    queryFn: () => storeManagerStore.listEmployees(),
    initialData: () => storeManagerStore.listEmployees(),
  })
}

export function useRestockQuery() {
  return useQuery({
    queryKey: storeManagerKeys.restock(),
    queryFn: getRestockPayload,
    initialData: getRestockPayload,
  })
}

export function usePlanogramQuery() {
  return useQuery({
    queryKey: storeManagerKeys.planogram(),
    queryFn: getPlanogramPayload,
    initialData: getPlanogramPayload,
  })
}

export function useSchedulesQuery() {
  return useQuery({
    queryKey: storeManagerKeys.schedules(),
    queryFn: getSchedulesPayload,
    initialData: getSchedulesPayload,
  })
}
