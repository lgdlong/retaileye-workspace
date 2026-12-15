import { useQuery } from "@tanstack/react-query"
import { SPOT_AUDIT_QUERY_KEY } from "@/mock-data/spot-audit"
import { staffKeys } from "./keys"
import { staffStore } from "./staff-store"

function getShellPayload() {
  return {
    storeInfo: staffStore.getStoreInfo(),
    shelves: staffStore.listShelves(),
    notifications: staffStore.listNotifications(),
    capturedShelves: staffStore.listCapturedShelves(),
  }
}

function getShiftsPayload() {
  return {
    shifts: staffStore.listShifts(),
    shelves: staffStore.listShelves(),
    capturedShelves: staffStore.listCapturedShelves(),
  }
}

function getShelfCellsPayload(shelfId: string) {
  return {
    shelfId,
    cells: staffStore.cellsFor(shelfId),
    storeInfo: staffStore.getStoreInfo(),
  }
}

function getAlertsPayload() {
  return {
    alerts: staffStore.listAlerts(),
  }
}

function getOpenTasksPayload() {
  return {
    tasks: staffStore.openTasks(),
  }
}

function getAssignedTasksPayload() {
  return {
    tasks: staffStore.listAssignedTasks(),
  }
}

function getRefillRunPayload(shiftId?: string, shelfIds?: readonly string[]) {
  return staffStore.getRefillRun(shiftId, shelfIds)
}

export function useStaffShellQuery() {
  return useQuery({
    queryKey: staffKeys.shell(),
    queryFn: getShellPayload,
    initialData: getShellPayload,
  })
}

export function useShiftsQuery() {
  return useQuery({
    queryKey: staffKeys.shifts(),
    queryFn: getShiftsPayload,
    initialData: getShiftsPayload,
  })
}

export function useShelfCellsQuery(shelfId: string) {
  return useQuery({
    queryKey: staffKeys.shelfCells(shelfId),
    queryFn: () => getShelfCellsPayload(shelfId),
    initialData: () => getShelfCellsPayload(shelfId),
  })
}

export function useAlertsQuery() {
  return useQuery({
    queryKey: staffKeys.alerts(),
    queryFn: getAlertsPayload,
    initialData: getAlertsPayload,
  })
}

export function useOpenTasksQuery() {
  return useQuery({
    queryKey: staffKeys.openTasks(),
    queryFn: getOpenTasksPayload,
    initialData: getOpenTasksPayload,
  })
}

export function useAssignedTasksQuery() {
  return useQuery({
    queryKey: staffKeys.assignedTasks(),
    queryFn: getAssignedTasksPayload,
    initialData: getAssignedTasksPayload,
  })
}

export function useRefillRunQuery(shiftId?: string, shelfIds?: readonly string[]) {
  return useQuery({
    queryKey: staffKeys.refillRun(shiftId, shelfIds),
    queryFn: () => getRefillRunPayload(shiftId, shelfIds),
    initialData: () => getRefillRunPayload(shiftId, shelfIds),
  })
}

export function useSpotAuditsQuery() {
  return useQuery({
    queryKey: SPOT_AUDIT_QUERY_KEY,
    queryFn: () => staffStore.listSpotAudits(),
    initialData: () => staffStore.listSpotAudits(),
  })
}
