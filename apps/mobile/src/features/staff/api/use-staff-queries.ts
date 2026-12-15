import { queryOptions, useQuery } from "@tanstack/react-query"
import { staffKeys } from "./keys"
import { staffService } from "./staff-service"

export const staffStoreInfoQueryOptions = () =>
  queryOptions({
    queryKey: staffKeys.storeInfo(),
    queryFn: () => staffService.getStoreInfo(),
  })

export const staffShelvesQueryOptions = () =>
  queryOptions({
    queryKey: staffKeys.shelves(),
    queryFn: () => staffService.listShelves(),
  })

export const staffShiftsQueryOptions = () =>
  queryOptions({
    queryKey: staffKeys.shifts(),
    queryFn: () => staffService.listShifts(),
  })

export const staffCapturedShelvesQueryOptions = () =>
  queryOptions({
    queryKey: staffKeys.capturedShelves(),
    queryFn: () => staffService.listCapturedShelves(),
  })

export const staffShelfCellsQueryOptions = (shelfId: string) =>
  queryOptions({
    queryKey: staffKeys.shelfCells(shelfId),
    queryFn: () => staffService.getShelfCells(shelfId),
    enabled: Boolean(shelfId),
  })

export const staffAlertsQueryOptions = () =>
  queryOptions({
    queryKey: staffKeys.alerts(),
    queryFn: () => staffService.listAlerts(),
  })

export const staffOpenTasksQueryOptions = () =>
  queryOptions({
    queryKey: staffKeys.openTasks(),
    queryFn: () => staffService.listOpenTasks(),
  })

export const staffAssignedTasksQueryOptions = () =>
  queryOptions({
    queryKey: staffKeys.assignedTasks(),
    queryFn: () => staffService.listAssignedTasks(),
  })

export const staffRefillRunQueryOptions = (shiftId?: string, shelfIds?: readonly string[]) =>
  queryOptions({
    queryKey: staffKeys.refillRun(shiftId, shelfIds),
    queryFn: () => staffService.getRefillRun(shiftId, shelfIds),
  })

export const staffSpotAuditsQueryOptions = () =>
  queryOptions({
    queryKey: staffKeys.spotAudits(),
    queryFn: () => staffService.listSpotAudits(),
  })

export function useStaffStoreInfo() {
  return useQuery(staffStoreInfoQueryOptions())
}

export function useStaffShelves() {
  return useQuery(staffShelvesQueryOptions())
}

export function useStaffShifts() {
  return useQuery(staffShiftsQueryOptions())
}

export function useStaffCapturedShelves() {
  return useQuery(staffCapturedShelvesQueryOptions())
}

export function useStaffShelfCells(shelfId: string) {
  return useQuery(staffShelfCellsQueryOptions(shelfId))
}

export function useStaffAlerts() {
  return useQuery(staffAlertsQueryOptions())
}

export function useStaffOpenTasks() {
  return useQuery(staffOpenTasksQueryOptions())
}

export function useStaffAssignedTasks() {
  return useQuery(staffAssignedTasksQueryOptions())
}

export function useStaffRefillRun(shiftId?: string, shelfIds?: readonly string[]) {
  return useQuery(staffRefillRunQueryOptions(shiftId, shelfIds))
}

export function useStaffSpotAudits() {
  return useQuery(staffSpotAuditsQueryOptions())
}
