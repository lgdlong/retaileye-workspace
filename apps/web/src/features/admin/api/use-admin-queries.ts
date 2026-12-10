import { useQuery } from "@tanstack/react-query"
import { adminStore } from "@/mocks/admin/store"
import { adminKeys } from "./keys"

export function useStoresQuery() {
  return useQuery({
    queryKey: adminKeys.stores(),
    queryFn: () => adminStore.listStores(),
  })
}

export function useUsersQuery() {
  return useQuery({
    queryKey: adminKeys.users(),
    queryFn: () => adminStore.listUsers(),
  })
}

export function useShelvesQuery() {
  return useQuery({
    queryKey: adminKeys.shelves(),
    queryFn: () => adminStore.listShelves(),
  })
}

export function useSkusQuery() {
  return useQuery({
    queryKey: adminKeys.skus(),
    queryFn: () => adminStore.listSkus(),
  })
}

export function useThresholdsQuery() {
  return useQuery({
    queryKey: adminKeys.thresholds(),
    queryFn: () => adminStore.getThresholds(),
  })
}

export function useAuditLogsQuery() {
  return useQuery({
    queryKey: adminKeys.logs(),
    queryFn: () => adminStore.listLogs(),
  })
}
